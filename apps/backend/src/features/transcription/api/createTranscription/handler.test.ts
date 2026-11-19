import assert from 'node:assert/strict';
import { test } from 'node:test';
import { maxAudioBytes } from '@voice/contracts';
import { HttpStatusCode } from 'axios';
import { Hono } from 'hono';
import type { TranscriptionService } from '../../services/transcriptionService.ts';
import { Err, Ok } from '../../../../shared/result.ts';
import { createTranscriptionHandler } from './handler.ts';
import { createTranscriptionRoute, limitAudioRequest } from './route.ts';

function appWithTranscriber(transcribe: TranscriptionService['transcribe']) {
    const app = new Hono();
    const { method, path } = createTranscriptionRoute;
    app.on(method, path, limitAudioRequest, createTranscriptionHandler({ transcribe }));
    return app;
}

function upload(file?: File) {
    const body = new FormData();
    if (file) body.set('audio', file);
    return { method: 'POST', body };
}

const audio = new File(['test'], 'recording.webm', { type: 'audio/webm' });

test('returns the transcript for a valid multipart upload', async () => {
    const app = appWithTranscriber(async file => {
        assert.equal(file.type, 'audio/webm');
        assert.equal(await file.text(), 'test');
        return Ok({ text: 'Hello world' });
    });
    const response = await app.request('/api/transcriptions', upload(audio));
    assert.equal(response.status, HttpStatusCode.Ok);
    assert.deepEqual(await response.json(), { text: 'Hello world' });
});

test('rejects missing, empty, unsupported, and oversized uploads', async () => {
    const app = appWithTranscriber(async () => assert.fail('Invalid files should never reach the provider'));
    const cases = [
        { status: HttpStatusCode.BadRequest },
        { status: HttpStatusCode.BadRequest, file: new File([], 'empty.webm', { type: 'audio/webm' }) },
        { status: HttpStatusCode.BadRequest, file: new File(['test'], 'test.txt', { type: 'text/plain' }) },
        { status: HttpStatusCode.ContentTooLarge, file: new File([new Uint8Array(maxAudioBytes + 1)], 'big.webm', { type: 'audio/webm' }) },
    ];
    for (const { status, file } of cases) {
        const response = await app.request('/api/transcriptions', upload(file));
        assert.equal(response.status, status);
    }
});

test('rejects non-multipart and malformed multipart requests before transcription', async () => {
    const app = appWithTranscriber(async () => assert.fail('Invalid requests should never reach the provider'));
    const cases = [
        { contentType: 'application/json', status: HttpStatusCode.UnsupportedMediaType, message: 'Upload the audio using multipart form data.' },
        { contentType: 'multipart/form-data', status: HttpStatusCode.BadRequest, message: 'The upload could not be read.' },
    ];

    for (const { contentType, status, message } of cases) {
        const response = await app.request('/api/transcriptions', {
            method: 'POST',
            headers: { 'content-type': contentType },
            body: '{}',
        });
        assert.equal(response.status, status);
        assert.deepEqual(await response.json(), { message });
    }
});

test('rejects a request that exceeds the multipart body limit', async () => {
    const app = appWithTranscriber(async () => assert.fail('Oversized requests should never reach the provider'));
    const body = new FormData();
    body.set('audio', audio);
    body.set('padding', 'x'.repeat(maxAudioBytes + 64 * 1024));

    const response = await app.request('/api/transcriptions', { method: 'POST', body });
    assert.equal(response.status, HttpStatusCode.ContentTooLarge);
    assert.deepEqual(await response.json(), { message: 'The recording exceeds 10 MB.' });
});

test('returns an actionable error when the provider rate limits requests', async () => {
    const app = appWithTranscriber(async () => Err('rateLimited'));
    const response = await app.request('/api/transcriptions', upload(audio));
    assert.equal(response.status, HttpStatusCode.ServiceUnavailable);
    assert.deepEqual(await response.json(), { message: 'The transcription service is busy. Try again shortly.' });
});
