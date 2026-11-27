import { z } from 'zod';

export const recordingIdSchema = z.uuid();
const recordingStatusSchema = z.enum(['UPLOADED', 'TRANSCRIBING', 'TRANSCRIBED', 'FAILED']);

export const recordingSchema = z.object({
    id: recordingIdSchema,
    status: recordingStatusSchema,
    createdAt: z.iso.datetime(),
    mimeType: z.string(),
    sizeBytes: z.number().int().positive(),
    transcript: z.string().nullable(),
    errorMessage: z.string().nullable(),
});

export type Recording = z.infer<typeof recordingSchema>;
