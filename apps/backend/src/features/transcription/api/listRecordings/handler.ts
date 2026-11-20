import type { Context } from 'hono';
import type { RecordingsService } from '../../services/recordingsService.ts';

export function listRecordingsHandler(service: Pick<RecordingsService, 'list'>) {
    return async (context: Context) => {
        return context.json(await service.list());
    };
}
