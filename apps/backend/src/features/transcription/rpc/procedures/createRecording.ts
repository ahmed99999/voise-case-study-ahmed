import { recordingsImplementation } from '../recordingsImplementation.ts';

export const createRecording = recordingsImplementation.recordings.create
    .handler(({ input, context }) => context.recordings.create(input.audio));
