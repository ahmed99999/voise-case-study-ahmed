import { apiErrorSchema, recordingSchema, recordingsSchema } from '@voice/contracts';
import { isAxiosError } from 'axios';
import { getVoiceNotesAPI } from './generated/client.ts';

const client = getVoiceNotesAPI();

function requestFailed(error: unknown): never {
    if (isAxiosError(error)) {
        const response = apiErrorSchema.safeParse(error.response?.data);
        if (response.success) {
            throw new Error(response.data.message);
        }
    }

    throw new Error('The request failed. Try again.');
}

export async function createRecording(audio: File) {
    const data = await client.createRecording({ audio }).catch(requestFailed);
    return recordingSchema.parse(data);
}

export async function getRecording(id: string) {
    const data = await client.getRecording(id).catch(requestFailed);
    return recordingSchema.parse(data);
}

export async function listRecordings() {
    const data = await client.listRecordings().catch(requestFailed);
    return recordingsSchema.parse(data);
}

export async function transcribeRecording(id: string) {
    const data = await client.transcribeRecording(id).catch(requestFailed);
    return recordingSchema.parse(data);
}
