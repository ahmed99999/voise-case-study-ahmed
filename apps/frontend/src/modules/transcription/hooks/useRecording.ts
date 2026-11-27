import { queryOptions, useQuery } from '@tanstack/react-query';
import { recordingsRpc } from '@/clients/transcriptions/rpcClient.ts';

function recordingQueryOptions(id: string) {
    return queryOptions({
        queryKey: ['recording', id] as const,
        queryFn: ({ signal }) => recordingsRpc.recordings.get({ id }, { signal }),
        retry: false,
        staleTime: 5_000,
        refetchInterval: query => query.state.data?.status === 'TRANSCRIBING' ? 2_000 : false,
    });
}

export function getRecordingQueryKey(id: string) {
    return recordingQueryOptions(id).queryKey;
}

export function useRecording(id: string) {
    return useQuery(recordingQueryOptions(id));
}
