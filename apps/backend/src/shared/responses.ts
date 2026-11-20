import { apiErrorSchema } from '@voice/contracts';
import type { ZodType } from 'zod';

export function jsonResponse(description: string, schema: ZodType) {
    return { description, content: { 'application/json': { schema } } };
}

export function errorResponse(description: string) {
    return jsonResponse(description, apiErrorSchema);
}