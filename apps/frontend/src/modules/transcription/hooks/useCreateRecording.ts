import { useMutation, useQueryClient } from '@tanstack/react-query';
import { createRecording } from '@/clients/transcriptions/client.ts';
import { getRecordingQueryKey } from './useRecording.ts';
import { getRecordingsQueryKey } from './useRecordings.ts';

export function getCreateRecordingMutationKey() {
    return ['create-recording'] as const;
}

export function useCreateRecording() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationKey: getCreateRecordingMutationKey(),
        mutationFn: createRecording,
        gcTime: 0,
        onSuccess: recording => {
            queryClient.setQueryData(getRecordingQueryKey(recording.id), recording);
            void queryClient.invalidateQueries({ queryKey: getRecordingsQueryKey() });
        },
    });
}
