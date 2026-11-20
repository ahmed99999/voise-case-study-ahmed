import { HttpStatusCode } from 'axios';
import { audioSchema } from '@voice/contracts';
import { attempt, Err, Ok, type Result } from '../../../../shared/result.ts';
type UploadError = {
    status: HttpStatusCode.BadRequest | HttpStatusCode.ContentTooLarge | HttpStatusCode.UnsupportedMediaType;
    message: string;
};

export async function validateAudioUpload(request: Request): Promise<Result<File, UploadError>> {
    const contentType = request.headers.get('content-type')?.split(';')[0].trim().toLowerCase();

    if (contentType !== 'multipart/form-data') {
        return Err({ status: HttpStatusCode.UnsupportedMediaType, message: 'Upload the audio using multipart form data.' });
    }

    const form = await attempt(() => request.formData());
    if (!form.success) {
        return Err({ status: HttpStatusCode.BadRequest, message: 'The upload could not be read.' });
    }

    const audio = audioSchema.safeParse(form.data.get('audio'));
    if (audio.success) {
        return Ok(audio.data);
    }

    const issue = audio.error.issues[0];
    if (issue.code === 'too_big') {
        return Err({ status: HttpStatusCode.ContentTooLarge, message: issue.message });
    }

    const message = issue.code === 'invalid_type' ? 'An audio file is required.' : issue.message;
    return Err({ status: HttpStatusCode.BadRequest, message });
}
