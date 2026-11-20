import { serve } from '@hono/node-server';
import { HttpStatusCode } from 'axios';
import { Hono } from 'hono';
import { transcriptionApi } from './features/transcription/api/index.ts';
import { createOpenApiDocument } from './openapi/document.ts';

const app = new Hono();
const hostname = '127.0.0.1';
const port = 3001;

app.get('/api/openapi.json', c => c.json(createOpenApiDocument()));

app.route('/', transcriptionApi);

app.onError((error, c) => {
    console.error('Request failed', c.req.method, c.req.path, error.name);
    return c.json({ message: 'Something went wrong. Try again.' }, HttpStatusCode.InternalServerError);
});

serve({ fetch: app.fetch, hostname, port }, () => {
    console.log(`API listening on http://${hostname}:${port}`);
});
