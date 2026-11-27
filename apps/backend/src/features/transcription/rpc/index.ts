import { environment } from '../../../environment.ts';
import { recordingsRepository } from '../repository/recordingsRepository.ts';
import { recordingsService } from '../services/recordingsService.ts';
import { transcriptionService } from '../services/transcriptionService.ts';
import { createAudioStorage } from '../storage/audioStorage.ts';
import { createRecordingsRpcHandler } from './handler.ts';

export const recordingsApi = createRecordingsRpcHandler(recordingsService({
    recordingsRepository,
    audioStorage: createAudioStorage(environment().RECORDINGS_DIRECTORY),
    transcriptionService,
}));
