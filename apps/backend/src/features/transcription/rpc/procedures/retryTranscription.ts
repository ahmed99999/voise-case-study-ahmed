import { ORPCError } from '@orpc/server';
import { recordingsImplementation } from '../recordingsImplementation.ts';

export const retryTranscription = recordingsImplementation.recordings.retryTranscription
    .handler(async ({ input, context }) => {
        const result = await context.recordings.transcribe(input.id);
        if (result.success) return result.data;

        if (result.error === 'notFound') {
            throw new ORPCError('NOT_FOUND', { message: 'Recording not found.' });
        }

        throw new ORPCError('CONFLICT', { message: 'Transcription is already in progress.' });
    });
