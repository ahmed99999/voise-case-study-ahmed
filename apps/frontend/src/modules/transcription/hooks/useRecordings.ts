import { useQuery } from '@tanstack/react-query';
import { recordingsRpc } from '@/clients/transcriptions/rpcClient.ts';

export function getRecordingsQueryKey() {
    return ['recordings'] as const;
}

export function useRecordings() {
    return useQuery({
        queryKey: getRecordingsQueryKey(),
        queryFn: ({ signal }) => recordingsRpc.recordings.list(undefined, { signal }),
    });
}
