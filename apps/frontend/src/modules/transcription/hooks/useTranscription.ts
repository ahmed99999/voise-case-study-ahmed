import { useMutation } from '@tanstack/react-query';
import { createTranscription } from '@/clients/transcriptions/client.ts';

export function getUseTranscriptionMutationKey() {
    return ['create-transcription'] as const;
}

export function useTranscription() {
    return useMutation({
        mutationKey: getUseTranscriptionMutationKey(),
        gcTime: 0,
        mutationFn: createTranscription,
    });
}
