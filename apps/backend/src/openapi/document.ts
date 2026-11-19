import { OpenAPIRegistry, OpenApiGeneratorV3 } from '@asteasolutions/zod-to-openapi';
import { createTranscriptionRoute } from '../features/transcription/api/createTranscription/route.ts';

export function createOpenApiDocument() {
    const registry = new OpenAPIRegistry();
    registry.registerPath(createTranscriptionRoute);

    return new OpenApiGeneratorV3(registry.definitions).generateDocument({
        openapi: '3.0.3',
        info: { title: 'Voice Notes API', version: '1.0.0' },
    });
}
