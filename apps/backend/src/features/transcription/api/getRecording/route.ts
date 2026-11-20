import type { RouteConfig } from '@asteasolutions/zod-to-openapi';
import { recordingIdSchema, recordingSchema } from '@voice/contracts';
import { HttpStatusCode } from 'axios';
import { z } from 'zod';
import { errorResponse, jsonResponse } from '../../../../shared/responses.ts';

export const getRecordingParams = z.object({ id: recordingIdSchema });

export const getRecordingRoute = {
    method: 'get',
    path: '/api/recordings/{id}',
    operationId: 'getRecording',
    request: { params: getRecordingParams },
    responses: {
        [HttpStatusCode.Ok]: jsonResponse('Saved recording', recordingSchema),
        [HttpStatusCode.BadRequest]: errorResponse('Invalid recording ID'),
        [HttpStatusCode.NotFound]: errorResponse('Recording not found'),
    },
} satisfies RouteConfig;
