import { HttpStatusCode } from 'axios';
import type { Context } from 'hono';
import type { RecordingsService } from '../../services/recordingsService.ts';
import { transcribeRecordingParams } from './route.ts';

export function transcribeRecordingHandler(service: Pick<RecordingsService, 'transcribe'>) {
    return async (context: Context) => {
        const params = transcribeRecordingParams.safeParse(context.req.param());
        if (!params.success) {
            return context.json({message: 'Invalid recording ID.'}, HttpStatusCode.BadRequest);
        }

        const result = await service.transcribe(params.data.id);
        if (result.success) {
            return context.json(result.data);
        }

        if (result.error === 'notFound') {
            return context.json({message: 'Recording not found.'}, HttpStatusCode.NotFound);
        }
        return context.json({ message: 'Transcription is already in progress.' }, HttpStatusCode.Conflict);
    };
}
