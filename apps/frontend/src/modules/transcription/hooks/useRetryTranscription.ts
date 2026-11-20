import { useMutation, useQueryClient } from '@tanstack/react-query';
import { transcribeRecording } from '@/clients/transcriptions/client.ts';
import { getRecordingQueryKey } from './useRecording.ts';
import { getRecordingsQueryKey } from './useRecordings.ts';

export function getRetryTranscriptionMutationKey() {
    return ['retry-transcription'] as const;
}

export function useRetryTranscription() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationKey: getRetryTranscriptionMutationKey(),
        mutationFn: transcribeRecording,
        onSuccess: recording => {
            queryClient.setQueryData(getRecordingQueryKey(recording.id), recording);
        },
        onSettled: (_, _error, id) => {
            void queryClient.invalidateQueries({ queryKey: getRecordingQueryKey(id) });
            void queryClient.invalidateQueries({ queryKey: getRecordingsQueryKey() });
        },
    });
}
