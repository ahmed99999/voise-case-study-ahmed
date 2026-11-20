import { OpenAPIRegistry, OpenApiGeneratorV3 } from '@asteasolutions/zod-to-openapi';
import { createRecordingRoute } from '../features/transcription/api/createRecording/route.ts';
import { getRecordingRoute } from '../features/transcription/api/getRecording/route.ts';
import { listRecordingsRoute } from '../features/transcription/api/listRecordings/route.ts';
import { transcribeRecordingRoute } from '../features/transcription/api/transcribeRecording/route.ts';

export function createOpenApiDocument() {
    const registry = new OpenAPIRegistry();
    for (const route of [createRecordingRoute, getRecordingRoute, listRecordingsRoute, transcribeRecordingRoute]) {
        registry.registerPath(route);
    }

    return new OpenApiGeneratorV3(registry.definitions).generateDocument({
        openapi: '3.0.3',
        info: { title: 'Voice Notes API', version: '1.0.0' },
    });
}
