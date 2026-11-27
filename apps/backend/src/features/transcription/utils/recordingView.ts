import type { ListRecordingsResponse, Recording } from '@voice/contracts';
import type { RecordingsRepository } from '../repository/recordingsRepository.ts';
import { attemptLeaseMs, interruptedMessage } from '../constants/transcriptionAttempt.ts';

type SavedRecording = NonNullable<Awaited<ReturnType<RecordingsRepository['find']>>>;
type RecordingSummary = ListRecordingsResponse[number];

export function toRecordingSummary(recording: Pick<SavedRecording, keyof RecordingSummary | 'transcriptionStartedAt'>): RecordingSummary {
    const { id, status, createdAt, mimeType, sizeBytes, transcriptionStartedAt } = recording;
    const expired = status === 'TRANSCRIBING' && transcriptionStartedAt
        && Date.now() - transcriptionStartedAt.getTime() >= attemptLeaseMs;
    return { id, status: expired ? 'FAILED' : status, createdAt: createdAt.toISOString(), mimeType, sizeBytes };
}

export function toRecording(recording: SavedRecording): Recording {
    const summary = toRecordingSummary(recording);
    return {
        ...summary,
        transcript: recording.transcript,
        errorMessage: summary.status !== recording.status ? interruptedMessage : recording.errorMessage,
    };
}
