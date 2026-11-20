import type { RouteConfig } from '@asteasolutions/zod-to-openapi';
import { maxAudioBytes, recordingSchema } from '@voice/contracts';
import { HttpStatusCode } from 'axios';
import { bodyLimit } from 'hono/body-limit';
import { errorResponse, jsonResponse } from '../../../../shared/responses.ts';

const multipartOverheadBytes = 64 * 1024;

export const limitAudioRequest = bodyLimit({
    maxSize: maxAudioBytes + multipartOverheadBytes,
    onError: c => c.json({ message: 'The recording exceeds 10 MB.' }, HttpStatusCode.ContentTooLarge),
});

export const createRecordingRoute = {
    method: 'post',
    path: '/api/recordings',
    operationId: 'createRecording',
    summary: 'Save and transcribe a microphone recording',
    request: {
        body: {
            required: true,
            content: {
                'multipart/form-data': {
                    schema: {
                        type: 'object',
                        required: ['audio'],
                        properties: { audio: { type: 'string', format: 'binary' } },
                    },
                },
            },
        },
    },
    responses: {
        [HttpStatusCode.Created]: jsonResponse('Saved recording with transcription outcome', recordingSchema),
        [HttpStatusCode.BadRequest]: errorResponse('Malformed upload or invalid audio'),
        [HttpStatusCode.ContentTooLarge]: errorResponse('Upload exceeds the size limit'),
        [HttpStatusCode.UnsupportedMediaType]: errorResponse('Expected multipart form data'),
        [HttpStatusCode.InternalServerError]: errorResponse('Could not save the recording'),
    },
} satisfies RouteConfig;
