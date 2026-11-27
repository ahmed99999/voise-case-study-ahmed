import { z } from 'zod';
import { recordingIdSchema, recordingSchema } from '../recording.ts';

export const retryTranscriptionRequestSchema = z.object({ id: recordingIdSchema });
export const retryTranscriptionResponseSchema = recordingSchema;
export type RetryTranscriptionRequest = z.infer<typeof retryTranscriptionRequestSchema>;
export type RetryTranscriptionResponse = z.infer<typeof retryTranscriptionResponseSchema>;
