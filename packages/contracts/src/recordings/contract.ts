import { oc, type ContractRouterClient } from '@orpc/contract';
import {
    createRecordingRequestSchema,
    createRecordingResponseSchema,
} from './endpoints/createRecording.ts';
import {
    getRecordingRequestSchema,
    getRecordingResponseSchema,
} from './endpoints/getRecording.ts';
import {
    listRecordingsRequestSchema,
    listRecordingsResponseSchema,
} from './endpoints/listRecordings.ts';
import {
    retryTranscriptionRequestSchema,
    retryTranscriptionResponseSchema,
} from './endpoints/retryTranscription.ts';

export const recordingsContract = {
    recordings: {
        create: oc.input(createRecordingRequestSchema).output(createRecordingResponseSchema),
        get: oc.input(getRecordingRequestSchema).output(getRecordingResponseSchema),
        list: oc.input(listRecordingsRequestSchema).output(listRecordingsResponseSchema),
        retryTranscription: oc.input(retryTranscriptionRequestSchema).output(retryTranscriptionResponseSchema),
    },
};

export type RecordingsRpcClient = ContractRouterClient<typeof recordingsContract>;
