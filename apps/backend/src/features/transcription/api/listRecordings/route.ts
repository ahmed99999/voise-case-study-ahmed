import type { RouteConfig } from '@asteasolutions/zod-to-openapi';
import { recordingsSchema } from '@voice/contracts';
import { HttpStatusCode } from 'axios';
import { jsonResponse } from '../../../../shared/responses.ts';

export const listRecordingsRoute = {
    method: 'get',
    path: '/api/recordings',
    operationId: 'listRecordings',
    responses: {
        [HttpStatusCode.Ok]: jsonResponse('Recordings ordered newest first', recordingsSchema),
    },
} satisfies RouteConfig;
