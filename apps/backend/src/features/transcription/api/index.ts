import { Hono } from 'hono';
import { environment } from '../../../environment.ts';
import { recordingsRepository } from '../repository/recordingsRepository.ts';
import { recordingsService } from '../services/recordingsService.ts';
import { transcriptionService } from '../services/transcriptionService.ts';
import { createAudioStorage } from '../storage/audioStorage.ts';
import { createRecordingHandler } from './createRecording/handler.ts';
import { createRecordingRoute, limitAudioRequest } from './createRecording/route.ts';
import { getRecordingHandler } from './getRecording/handler.ts';
import { getRecordingRoute } from './getRecording/route.ts';
import { listRecordingsHandler } from './listRecordings/handler.ts';
import { listRecordingsRoute } from './listRecordings/route.ts';
import { transcribeRecordingHandler } from './transcribeRecording/handler.ts';
import { transcribeRecordingRoute } from './transcribeRecording/route.ts';

const service = recordingsService({
    recordingsRepository,
    audioStorage: createAudioStorage(environment().RECORDINGS_DIRECTORY),
    transcriptionService,
});

export const transcriptionApi = new Hono();

transcriptionApi.on(createRecordingRoute.method, createRecordingRoute.path, limitAudioRequest, createRecordingHandler(service));
transcriptionApi.on(listRecordingsRoute.method, listRecordingsRoute.path, listRecordingsHandler(service));
transcriptionApi.on(getRecordingRoute.method, getRecordingRoute.path.replace('{id}', ':id'), getRecordingHandler(service));
transcriptionApi.on(
    transcribeRecordingRoute.method,
    transcribeRecordingRoute.path.replace('{id}', ':id'),
    transcribeRecordingHandler(service),
);
