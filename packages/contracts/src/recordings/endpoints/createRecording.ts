import { z } from 'zod';
import { audioSchema } from '../audio.ts';
import { recordingSchema } from '../recording.ts';

export const createRecordingRequestSchema = z.object({ audio: audioSchema });
export const createRecordingResponseSchema = recordingSchema;
export type CreateRecordingRequest = z.infer<typeof createRecordingRequestSchema>;
export type CreateRecordingResponse = z.infer<typeof createRecordingResponseSchema>;
