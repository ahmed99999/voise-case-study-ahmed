import { HttpStatusCode } from 'axios';
import type { TranscriptionFailure } from '../../services/transcriptionService.ts';

export const transcriptionErrors = {
    unavailable: { status: HttpStatusCode.BadGateway, message: 'Transcription failed. Try again.' },
    rateLimited: { status: HttpStatusCode.ServiceUnavailable, message: 'The transcription service is busy. Try again shortly.' },
    timedOut: { status: HttpStatusCode.GatewayTimeout, message: 'Transcription timed out. Try again.' },
} as const satisfies Record<TranscriptionFailure, { status: HttpStatusCode; message: string }>;

export type UploadError = {
    status: HttpStatusCode.BadRequest | HttpStatusCode.ContentTooLarge | HttpStatusCode.UnsupportedMediaType;
    message: string;
};