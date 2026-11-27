import { BodyLimitPlugin, RPCHandler } from '@orpc/server/fetch';
import { maxAudioBytes } from '@voice/contracts';
import { Hono } from 'hono';
import type { RecordingsService } from '../services/recordingsService.ts';
import { recordingsRouter } from './router.ts';

const rpcPrefix = '/rpc';
const multipartOverheadBytes = 64 * 1024;

export function createRecordingsRpcHandler(recordings: RecordingsService) {
    const handler = new RPCHandler(recordingsRouter, {
        plugins: [new BodyLimitPlugin({ maxBodySize: maxAudioBytes + multipartOverheadBytes })],
    });
    const app = new Hono();

    app.use(`${rpcPrefix}/*`, async (context, next) => {
        const result = await handler.handle(context.req.raw, {
            prefix: rpcPrefix,
            context: { recordings },
        });

        if (result.matched) return result.response;
        await next();
    });

    return app;
}
