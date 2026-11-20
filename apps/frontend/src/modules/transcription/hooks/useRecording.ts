import { useQuery } from '@tanstack/react-query';
import { getRecording } from '@/clients/transcriptions/client.ts';

export function getRecordingQueryKey(id: string) {
    return ['recording', id] as const;
}

export function useRecording(id: string) {
    return useQuery({
        queryKey: getRecordingQueryKey(id),
        queryFn: () => getRecording(id),
        retry: false,
        staleTime: 5_000,
        refetchInterval: query => query.state.data?.status === 'TRANSCRIBING' ? 2_000 : false,
    });
}
