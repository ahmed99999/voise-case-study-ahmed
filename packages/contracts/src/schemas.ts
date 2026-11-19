import { z } from 'zod';
import { getAudioExtension } from './audioFormat.ts';

export const maxAudioBytes = 10 * 1024 * 1024;

export const audioSchema = z.file()
    .min(1, 'The recording is empty.')
    .max(maxAudioBytes, 'The recording exceeds 10 MB.')
    .refine(file => Boolean(getAudioExtension(file.type)), 'Unsupported audio format.');

export const transcriptSchema = z.object({ text: z.string().trim() });
export const apiErrorSchema = z.object({ message: z.string() });
