import { implement } from '@orpc/server';
import { recordingsContract } from '@voice/contracts/recordings/rpc';
import type { RecordingsService } from '../services/recordingsService.ts';

type RecordingsContext = { recordings: RecordingsService };

export const recordingsImplementation = implement(recordingsContract).$context<RecordingsContext>();
