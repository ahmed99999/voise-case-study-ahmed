import type { Context } from 'hono';
import type { TranscriptionService } from '../../services/transcriptionService.ts';
import { transcriptionErrors } from './errors.ts';
import { validateAudioUpload } from './validateAudioUpload.ts';

export function createTranscriptionHandler(service: TranscriptionService) {
    return async (context: Context) => {
        const upload = await validateAudioUpload(context.req.raw);
        if (!upload.success) {
            return context.json({ message: upload.error.message }, upload.error.status);
        }

        const result = await service.transcribe(upload.data);
        if (result.success) {
            return context.json(result.data);
        }

        const { status, message } = transcriptionErrors[result.error];
        return context.json({ message }, status);
    };
}
