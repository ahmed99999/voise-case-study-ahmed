import { recordingsImplementation } from './recordingsImplementation.ts';
import { createRecording } from './procedures/createRecording.ts';
import { getRecording } from './procedures/getRecording.ts';
import { listRecordings } from './procedures/listRecordings.ts';
import { retryTranscription } from './procedures/retryTranscription.ts';

export const recordingsRouter = recordingsImplementation.router({
    recordings: {
        create: createRecording,
        get: getRecording,
        list: listRecordings,
        retryTranscription,
    },
});
