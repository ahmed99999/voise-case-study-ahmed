import type { RecordingsRepository } from '../repository/recordingsRepository.ts';
import type { AudioStorage } from '../storage/audioStorage.ts';
import { toRecording, toRecordingSummary } from '../utils/recordingView.ts';
import { attempt, Err, Ok } from '../../../shared/result.ts';
import { attemptLeaseMs, failureMessages } from '../constants/transcriptionAttempt.ts';
import type { TranscriptionService } from './transcriptionService.ts';

type RecordingsServiceArgs = {
    recordingsRepository: RecordingsRepository;
    audioStorage: AudioStorage;
    transcriptionService: TranscriptionService;
};

export function recordingsService({
    recordingsRepository,
    audioStorage,
    transcriptionService,
}: RecordingsServiceArgs) {
    async function finishTranscription(
        { id, storageKey, mimeType }: { id: string; storageKey: string; mimeType: string },
        startedAt: Date,
    ) {
        const audio = await attempt(() => audioStorage.read(storageKey, mimeType));
        const result = audio.success
            ? await transcriptionService.transcribe(audio.data)
            : Err('audioUnavailable' as const);

        await recordingsRepository.finish(id, startedAt, result.success
            ? { transcript: result.data.text }
            : { errorMessage: failureMessages[result.error] });

        const updated = await recordingsRepository.find(id);
        return updated ? toRecording(updated) : null;
    }

    return {
        async create(audio: File) {
            const storageKey = await audioStorage.save(audio);
            const startedAt = new Date();
            const saved = await attempt(() => recordingsRepository.create({
                storageKey,
                mimeType: audio.type,
                sizeBytes: audio.size,
                transcriptionStartedAt: startedAt,
            }));

            if (!saved.success) {
                await audioStorage.remove(storageKey);
                throw saved.error;
            }

            const recording = await finishTranscription(saved.data, startedAt);
            if (!recording) {
                throw new Error('The saved recording could not be found.');
            }
            return recording;
        },
        async get(id: string) {
            const recording = await recordingsRepository.find(id);
            return recording ? toRecording(recording) : null;
        },
        async list() {
            return (await recordingsRepository.list()).map(toRecordingSummary);
        },
        async transcribe(id: string) {
            const recording = await recordingsRepository.find(id);
            if (!recording) {
                return Err('notFound' as const);
            }
            if (recording.status === 'TRANSCRIBED') {
                return Ok(toRecording(recording));
            }

            const startedAt = new Date();
            const expiredBefore = new Date(startedAt.getTime() - attemptLeaseMs);
            const { count } = await recordingsRepository.claim(id, startedAt, expiredBefore);
            if (count === 0) {
                return Err('busy' as const);
            }

            const updated = await finishTranscription(recording, startedAt);
            return updated ? Ok(updated) : Err('notFound' as const);
        },
    };
}

export type RecordingsService = ReturnType<typeof recordingsService>;
