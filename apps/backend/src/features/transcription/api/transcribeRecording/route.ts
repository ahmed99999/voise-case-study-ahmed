import type { RouteConfig } from '@asteasolutions/zod-to-openapi';
import { recordingIdSchema, recordingSchema } from '@voice/contracts';
import { HttpStatusCode } from 'axios';
import { z } from 'zod';
import { errorResponse, jsonResponse } from '../../../../shared/responses.ts';

export const transcribeRecordingParams = z.object({ id: recordingIdSchema });

export const transcribeRecordingRoute = {
    method: 'post',
    path: '/api/recordings/{id}/transcribe',
    operationId: 'transcribeRecording',
    request: { params: transcribeRecordingParams },
    responses: {
        [HttpStatusCode.Ok]: jsonResponse('Recording with the outcome of the attempt', recordingSchema),
        [HttpStatusCode.BadRequest]: errorResponse('Invalid recording ID'),
        [HttpStatusCode.NotFound]: errorResponse('Recording not found'),
        [HttpStatusCode.Conflict]: errorResponse('Transcription already in progress'),
    },
} satisfies RouteConfig;
