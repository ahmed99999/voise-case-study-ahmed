import { z } from 'zod';
import { recordingIdSchema, recordingSchema } from '../recording.ts';

export const getRecordingRequestSchema = z.object({ id: recordingIdSchema });
export const getRecordingResponseSchema = recordingSchema;
export type GetRecordingRequest = z.infer<typeof getRecordingRequestSchema>;
export type GetRecordingResponse = z.infer<typeof getRecordingResponseSchema>;
