import { useMutation, useQueryClient } from '@tanstack/react-query';
import { recordingsRpc } from '@/clients/transcriptions/rpcClient.ts';
import type { CreateRecordingRequest, CreateRecordingResponse } from '@voice/contracts/recordings/endpoints/createRecording';
import { getRecordingQueryKey } from './useRecording.ts';

export function getCreateRecordingMutationKey() {
    return ['create-recording'] as const;
}

type CreateRecordingOptions = {
    onSuccess?: (recording: CreateRecordingResponse) => void | Promise<void>;
};

export function useCreateRecording({ onSuccess }: CreateRecordingOptions = {}) {
    const queryClient = useQueryClient();

    return useMutation<CreateRecordingResponse, Error, CreateRecordingRequest['audio']>({
        mutationKey: getCreateRecordingMutationKey(),
        mutationFn: audio => recordingsRpc.recordings.create({ audio }),
        onSuccess: recording => {
            queryClient.setQueryData(getRecordingQueryKey(recording.id), recording);
            onSuccess?.(recording);
        },
    });
}
