import type { TranscriptionFailure } from '../services/transcriptionService.ts';

export const attemptLeaseMs = 60_000;
export const interruptedMessage = 'Transcription was interrupted. You can retry it.';

export const failureMessages: Record<TranscriptionFailure | 'audioUnavailable', string> = {
    unavailable: 'Transcription failed. Try again.',
    rateLimited: 'The transcription service is busy. Try again shortly.',
    timedOut: 'Transcription timed out. Try again.',
    audioUnavailable: 'The saved audio could not be read.',
};
