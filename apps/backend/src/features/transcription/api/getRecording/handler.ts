import { HttpStatusCode } from 'axios';
import type { Context } from 'hono';
import type { RecordingsService } from '../../services/recordingsService.ts';
import { getRecordingParams } from './route.ts';

export function getRecordingHandler(service: Pick<RecordingsService, 'get'>) {
    return async (context: Context) => {
        const params = getRecordingParams.safeParse(context.req.param());
        if (!params.success) {
            return context.json({message: 'Invalid recording ID.'}, HttpStatusCode.BadRequest);
        }

        const recording = await service.get(params.data.id);
        if (!recording) {
            return context.json({message: 'Recording not found.'}, HttpStatusCode.NotFound);
        }
        return context.json(recording);
    };
}
