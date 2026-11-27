import { z } from 'zod';
import { recordingSchema } from '../recording.ts';

export const listRecordingsRequestSchema = z.void();
export const listRecordingsResponseSchema = z.array(recordingSchema.omit({ transcript: true, errorMessage: true }));
export type ListRecordingsRequest = z.infer<typeof listRecordingsRequestSchema>;
export type ListRecordingsResponse = z.infer<typeof listRecordingsResponseSchema>;
