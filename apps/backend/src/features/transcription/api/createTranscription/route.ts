import { apiErrorSchema, maxAudioBytes, transcriptSchema } from '@voice/contracts';
import type { RouteConfig } from '@asteasolutions/zod-to-openapi';
import { HttpStatusCode } from 'axios';
import { bodyLimit } from 'hono/body-limit';

const multipartOverheadBytes = 64 * 1024;

export const limitAudioRequest = bodyLimit({
    // Leave room for multipart headers and boundaries around the audio.
    maxSize: maxAudioBytes + multipartOverheadBytes,
    onError: c => c.json({ message: 'The recording exceeds 10 MB.' }, HttpStatusCode.ContentTooLarge),
});

function errorResponse(description: string) {
    return { description, content: { 'application/json': { schema: apiErrorSchema } } };
}

export const createTranscriptionRoute = {
    method: 'post',
    path: '/api/transcriptions',
    operationId: 'createTranscription',
    summary: 'Transcribe a recording',
    request: {
        body: {
            required: true,
            content: {
                'multipart/form-data': {
                    schema: {
                        type: 'object',
                        required: ['audio'],
                        properties: {
                            audio: {
                                type: 'string',
                                format: 'binary',
                                description: 'Non-empty WebM, MP4, or Ogg recording up to 10 MiB.',
                            },
                        },
                    },
                },
            },
        },
    },
    responses: {
        [HttpStatusCode.Ok]: {
            description: 'Completed transcription',
            content: { 'application/json': { schema: transcriptSchema } },
        },
        [HttpStatusCode.BadRequest]: errorResponse('Malformed upload or invalid audio'),
        [HttpStatusCode.ContentTooLarge]: errorResponse('Upload exceeds the size limit'),
        [HttpStatusCode.UnsupportedMediaType]: errorResponse('Expected multipart form data'),
        [HttpStatusCode.BadGateway]: errorResponse('Transcription provider failed'),
        [HttpStatusCode.ServiceUnavailable]: errorResponse('Transcription provider is rate limited'),
        [HttpStatusCode.GatewayTimeout]: errorResponse('Transcription provider timed out'),
    },
} satisfies RouteConfig;
