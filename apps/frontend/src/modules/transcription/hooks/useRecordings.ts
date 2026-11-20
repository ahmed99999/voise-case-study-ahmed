import { useQuery } from '@tanstack/react-query';
import { listRecordings } from '@/clients/transcriptions/client.ts';

export function getRecordingsQueryKey() {
    return ['recordings'] as const;
}

export function useRecordings() {
    return useQuery({
        queryKey: getRecordingsQueryKey(),
        queryFn: listRecordings,
    });
}
