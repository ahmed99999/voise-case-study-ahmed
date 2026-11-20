import { HttpStatusCode } from 'axios';
import type { Context } from 'hono';
import type { RecordingsService } from '../../services/recordingsService.ts';
import { validateAudioUpload } from './validateAudioUpload.ts';

export function createRecordingHandler(service: Pick<RecordingsService, 'create'>) {
    return async (context: Context) => {
        const upload = await validateAudioUpload(context.req.raw);
        if (!upload.success) {
            return context.json({message: upload.error.message}, upload.error.status);
        }

        const recording = await service.create(upload.data);
        return context.json(recording, HttpStatusCode.Created);
    };
}
