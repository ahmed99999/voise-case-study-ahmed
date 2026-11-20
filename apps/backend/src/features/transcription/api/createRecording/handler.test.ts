import assert from 'node:assert/strict';
import { test } from 'node:test';
import { maxAudioBytes } from '@voice/contracts';
import { HttpStatusCode } from 'axios';
import { Hono } from 'hono';
import type { RecordingsService } from '../../services/recordingsService.ts';
import { createRecordingHandler } from './handler.ts';
import { createRecordingRoute, limitAudioRequest } from './route.ts';

function appWithService(create: RecordingsService['create']) {
    const app = new Hono();
    const { method, path } = createRecordingRoute;
    app.on(method, path, limitAudioRequest, createRecordingHandler({ create }));
    return app;
}

function upload(file?: File) {
    const body = new FormData();
    if (file) body.set('audio', file);
    return { method: 'POST', body };
}

const audio = new File(['test'], 'recording.webm', { type: 'audio/webm' });

test('returns the recording ID and transcription outcome in the upload response', async () => {
    const recording = {
        id: '0a490955-76b2-4033-99cf-a422b294d5b6',
        createdAt: '2026-11-20T00:00:00.000Z',
        mimeType: 'audio/webm',
        sizeBytes: 4,
        status: 'TRANSCRIBED' as const,
        transcript: 'Hello world',
        errorMessage: null,
    };
    const app = appWithService(async file => {
        assert.equal(file.type, 'audio/webm');
        assert.equal(await file.text(), 'test');
        return recording;
    });
    const response = await app.request('/api/recordings', upload(audio));
    assert.equal(response.status, HttpStatusCode.Created);
    assert.deepEqual(await response.json(), recording);
});

test('rejects missing, empty, unsupported, and oversized uploads', async () => {
    const app = appWithService(async () => assert.fail('Invalid files should never reach the provider'));
    const cases = [
        { status: HttpStatusCode.BadRequest },
        { status: HttpStatusCode.BadRequest, file: new File([], 'empty.webm', { type: 'audio/webm' }) },
        { status: HttpStatusCode.BadRequest, file: new File(['test'], 'test.txt', { type: 'text/plain' }) },
        { status: HttpStatusCode.ContentTooLarge, file: new File([new Uint8Array(maxAudioBytes + 1)], 'big.webm', { type: 'audio/webm' }) },
    ];
    for (const { status, file } of cases) {
        const response = await app.request('/api/recordings', upload(file));
        assert.equal(response.status, status);
    }
});

test('rejects non-multipart and malformed multipart requests before transcription', async () => {
    const app = appWithService(async () => assert.fail('Invalid requests should never reach the provider'));
    const cases = [
        { contentType: 'application/json', status: HttpStatusCode.UnsupportedMediaType, message: 'Upload the audio using multipart form data.' },
        { contentType: 'multipart/form-data', status: HttpStatusCode.BadRequest, message: 'The upload could not be read.' },
    ];

    for (const { contentType, status, message } of cases) {
        const response = await app.request('/api/recordings', {
            method: 'POST',
            headers: { 'content-type': contentType },
            body: '{}',
        });
        assert.equal(response.status, status);
        assert.deepEqual(await response.json(), { message });
    }
});

test('rejects a request that exceeds the multipart body limit', async () => {
    const app = appWithService(async () => assert.fail('Oversized requests should never reach the provider'));
    const body = new FormData();
    body.set('audio', audio);
    body.set('padding', 'x'.repeat(maxAudioBytes + 64 * 1024));

    const response = await app.request('/api/recordings', { method: 'POST', body });
    assert.equal(response.status, HttpStatusCode.ContentTooLarge);
    assert.deepEqual(await response.json(), { message: 'The recording exceeds 10 MB.' });
});
