import { HttpStatusCode, isAxiosError } from 'axios';
import { groqClient, groqRequestTimeoutMs } from '../clients/groq/client.ts';
import { attempt, Err, type Result } from '../../../shared/result.ts';

export type TranscriptionFailure = 'unavailable' | 'rateLimited' | 'timedOut';

export interface TranscriptionService {
    transcribe(audio: File): Promise<Result<{ text: string }, TranscriptionFailure>>;
}

export const transcriptionService: TranscriptionService = {
    async transcribe(audio) {
        const signal = AbortSignal.timeout(groqRequestTimeoutMs);
        const result = await attempt(() => groqClient.transcribe(audio, signal));

        if (result.success) {
            return result;
        }

        const axiosError = isAxiosError(result.error) ? result.error : undefined;

        if (axiosError?.response?.status === HttpStatusCode.TooManyRequests) {
            return Err('rateLimited');
        }

        if (signal.aborted || axiosError?.code === 'ECONNABORTED') {
            return Err('timedOut');
        }

        return Err('unavailable');
    },
};
