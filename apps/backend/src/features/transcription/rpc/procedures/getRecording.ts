import { ORPCError } from '@orpc/server';
import { recordingsImplementation } from '../recordingsImplementation.ts';

export const getRecording = recordingsImplementation.recordings.get
    .handler(async ({ input, context }) => {
        const recording = await context.recordings.get(input.id);
        if (!recording) {
            throw new ORPCError('NOT_FOUND', { message: 'Recording not found.' });
        }

        return recording;
    });
