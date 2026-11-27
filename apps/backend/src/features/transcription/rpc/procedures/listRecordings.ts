import { recordingsImplementation } from '../recordingsImplementation.ts';

export const listRecordings = recordingsImplementation.recordings.list
    .handler(({ context }) => context.recordings.list());
