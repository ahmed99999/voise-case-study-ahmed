import { Hono } from 'hono';
import { transcriptionService } from '../services/transcriptionService.ts';
import { createTranscriptionHandler } from './createTranscription/handler.ts';
import { createTranscriptionRoute, limitAudioRequest } from './createTranscription/route.ts';

export const transcriptionApi = new Hono();

transcriptionApi.on(
    createTranscriptionRoute.method,
    createTranscriptionRoute.path,
    limitAudioRequest,
    createTranscriptionHandler(transcriptionService),
);
