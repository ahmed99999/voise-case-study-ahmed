import type { Recording } from '@voice/contracts';

export const recordingStatusLabel: Record<Recording['status'], string> = {
    UPLOADED: 'Ready to transcribe',
    TRANSCRIBING: 'Transcribing',
    TRANSCRIBED: 'Transcribed',
    FAILED: 'Transcription failed',
};
