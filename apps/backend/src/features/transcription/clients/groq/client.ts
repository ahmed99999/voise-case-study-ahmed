import axios from 'axios';
import { getAudioExtension } from '@voice/contracts';
import { z } from 'zod';
import { environment } from '../../../../environment.ts';

export const groqRequestTimeoutMs = 30_000;
const transcriptSchema = z.object({ text: z.string().trim() });

export function createGroqClient(apiKey: string) {
    const client = axios.create({
        baseURL: 'https://api.groq.com/openai/v1',
        headers: { Authorization: `Bearer ${apiKey}` },
        timeout: groqRequestTimeoutMs,
        maxRedirects: 0,
    });

    return {
        async transcribe(file: File, signal: AbortSignal) {
            const body = new FormData();
            body.set('file', file, `recording.${getAudioExtension(file.type)}`);
            body.set('model', 'whisper-large-v3-turbo');
            body.set('response_format', 'json');

            const { data } = await client.post<unknown>('/audio/transcriptions', body, { signal });
            return transcriptSchema.parse(data);
        },
    };
}

export const groqClient = createGroqClient(environment().GROQ_API_KEY);
