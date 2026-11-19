import { apiErrorSchema, transcriptSchema } from '@voice/contracts';
import { isAxiosError } from 'axios';
import { getVoiceNotesAPI } from './generated/client.ts';

const client = getVoiceNotesAPI();

export async function createTranscription(audio: File) {
    const data = await client.createTranscription({ audio }).catch((error: unknown) => {
        if (isAxiosError(error)) {
            const response = apiErrorSchema.safeParse(error.response?.data);
            if (response.success) throw new Error(response.data.message);
        }

        throw new Error('The upload failed. Try again.');
    });

    const transcript = transcriptSchema.safeParse(data);
    if (!transcript.success) {
        throw new Error('The server returned an unreadable transcript. Try again.');
    }

    return transcript.data;
}
