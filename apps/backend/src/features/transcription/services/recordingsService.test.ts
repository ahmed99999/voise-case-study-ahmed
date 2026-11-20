import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { Err, Ok } from '../../../shared/result.ts';
import type { RecordingsRepository } from '../repository/recordingsRepository.ts';
import { createAudioStorage } from '../storage/audioStorage.ts';
import { recordingsService } from './recordingsService.ts';

type StoredRecording = Awaited<ReturnType<RecordingsRepository['create']>>;

test('upload returns a saved failure and retry transcribes the same stored audio', async t => {
    const directory = await mkdtemp(join(tmpdir(), 'voice-notes-'));
    t.after(() => rm(directory, { recursive: true, force: true }));

    const id = '0a490955-76b2-4033-99cf-a422b294d5b6';
    const now = new Date();
    let recording: StoredRecording;
    let attempts = 0;
    const transcribe = t.mock.fn(async (audio: File) => {
        assert.equal(recording.status, 'TRANSCRIBING');
        assert.equal(await audio.text(), 'original audio');
        attempts += 1;
        return attempts === 1 ? Err('rateLimited' as const) : Ok({ text: 'Hello world' });
    });

    const service = recordingsService({
        audioStorage: createAudioStorage(directory),
        transcriptionService: { transcribe },
        recordingsRepository: {
            async create(data) {
                recording = {
                    ...data,
                    id,
                    status: 'TRANSCRIBING',
                    createdAt: now,
                    updatedAt: now,
                    transcript: null,
                    errorMessage: null,
                };
                return recording;
            },
            async find() { return recording; },
            async list() { return [recording]; },
            async claim() {
                recording.status = 'TRANSCRIBING';
                return { count: 1 };
            },
            async finish(_id, _startedAt, outcome) {
                Object.assign(recording, outcome, {
                    status: 'transcript' in outcome ? 'TRANSCRIBED' : 'FAILED',
                    transcriptionStartedAt: null,
                });
                return { count: 1 };
            },
        },
    });

    const uploaded = await service.create(new File(['original audio'], 'recording.webm', { type: 'audio/webm' }));
    assert.equal(uploaded.id, id);
    assert.equal(uploaded.status, 'FAILED');
    assert.equal(uploaded.transcript, null);

    const retry = await service.transcribe(id);
    assert.ok(retry.success);
    assert.equal(retry.data.transcript, 'Hello world');
    assert.equal(transcribe.mock.callCount(), 2);
});
