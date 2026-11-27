import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createORPCClient } from '@orpc/client';
import { RPCLink } from '@orpc/client/fetch';
import { maxAudioBytes, type Recording } from '@voice/contracts';
import { Err, Ok } from '../../../shared/result.ts';
import type { RecordingsService } from '../services/recordingsService.ts';
import { createRecordingsRpcHandler } from './handler.ts';
import type { RecordingsRpcClient } from '@voice/contracts/recordings/rpc';

const recording: Recording = {
    id: '0a490955-76b2-4033-99cf-a422b294d5b6',
    createdAt: '2026-11-20T00:00:00.000Z',
    mimeType: 'audio/webm',
    sizeBytes: 4,
    status: 'TRANSCRIBED',
    transcript: 'Hello world',
    errorMessage: null,
};

function clientWith(service: Partial<RecordingsService>) {
    const app = createRecordingsRpcHandler({
        create: async () => assert.fail('Unexpected upload'),
        get: async () => assert.fail('Unexpected detail read'),
        list: async () => assert.fail('Unexpected list read'),
        transcribe: async () => assert.fail('Unexpected retry'),
        ...service,
    });
    const link = new RPCLink({
        url: 'http://localhost/rpc',
        fetch: async request => app.fetch(request),
    });

    return createORPCClient<RecordingsRpcClient>(link);
}

test('upload preserves the audio bytes and MIME type and returns the transcription result', async () => {
    const client = clientWith({
        async create(audio) {
            assert.equal(audio.name, 'recording.webm');
            assert.equal(audio.type, 'audio/webm');
            assert.equal(await audio.text(), 'test');
            return recording;
        },
    });

    const audio = new File(['test'], 'recording.webm', { type: 'audio/webm' });
    assert.deepEqual(await client.recordings.create({ audio }), recording);
});

test('rejects invalid audio and oversized requests before calling the service', async () => {
    const client = clientWith({});
    const files = [
        new File([], 'empty.webm', { type: 'audio/webm' }),
        new File(['test'], 'test.txt', { type: 'text/plain' }),
        new File([new Uint8Array(maxAudioBytes + 1)], 'big.webm', { type: 'audio/webm' }),
    ];

    for (const audio of files) {
        await assert.rejects(client.recordings.create({ audio }), { code: 'BAD_REQUEST' });
    }

    const oversized = new File([new Uint8Array(maxAudioBytes + 128 * 1024)], 'oversized.webm', { type: 'audio/webm' });
    await assert.rejects(client.recordings.create({ audio: oversized }), { code: 'PAYLOAD_TOO_LARGE' });
});

test('retry returns the updated recording and reports a missing or busy recording', async () => {
    const missingId = 'c2086f3f-36af-40e0-95f4-a8bc79d19add';
    const busyId = '6f9ccde5-abf2-4a11-a3b0-e533bf1850e8';
    const client = clientWith({
        async transcribe(id) {
            if (id === recording.id) return Ok(recording);
            if (id === missingId) return Err('notFound');
            return Err('busy');
        },
    });

    assert.deepEqual(await client.recordings.retryTranscription({ id: recording.id }), recording);
    await assert.rejects(client.recordings.retryTranscription({ id: missingId }), { code: 'NOT_FOUND' });
    await assert.rejects(client.recordings.retryTranscription({ id: busyId }), { code: 'CONFLICT' });
});

test('lists recording summaries and loads a recording by ID', async () => {
    const { transcript: _transcript, errorMessage: _errorMessage, ...summary } = recording;
    const client = clientWith({
        list: async () => [summary],
        get: async id => id === recording.id ? recording : null,
    });

    assert.deepEqual(await client.recordings.list(), [summary]);
    assert.deepEqual(await client.recordings.get({ id: recording.id }), recording);
    await assert.rejects(client.recordings.get({ id: 'c2086f3f-36af-40e0-95f4-a8bc79d19add' }), { code: 'NOT_FOUND' });
    await assert.rejects(client.recordings.get({ id: 'invalid' }), { code: 'BAD_REQUEST' });
});
