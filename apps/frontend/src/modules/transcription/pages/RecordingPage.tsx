import { Link, useParams } from '@tanstack/react-router';
import { recordingIdSchema } from '@voice/contracts';
import { Button } from '@/components/ui/button';
import { TranscriptionLoading } from '../components/TranscriptionLoading';
import { useRecording } from '../hooks/useRecording';
import { useRetryTranscription } from '../hooks/useRetryTranscription';
import { recordingStatusLabel } from '../types/recordingStatus';
import { formatRecordingDate } from '../utils/formatRecordingDate';

export function RecordingPage() {
    const { recordingId } = useParams({ from: '/recordings/$recordingId' });
    if (!recordingIdSchema.safeParse(recordingId).success) {
        return <p role="alert">This recording link is invalid.</p>;
    }

    return <RecordingDetails key={recordingId} id={recordingId} />;
}

function RecordingDetails({ id }: { id: string }) {
    const { data: recording, error, isPending } = useRecording(id);
    const { mutate: transcribe, isPending: isRetryPending, error: retryError } = useRetryTranscription();

    if (isPending) return <p role="status">Loading recording…</p>;
    if (!recording) {
        return (
            <>
                <p role="alert">{error?.message ?? 'Recording not found.'}</p>
                <Link to="/recordings" className="mt-4 inline-block text-sm font-medium text-primary underline">
                    Back to recordings
                </Link>
            </>
        );
    }

    const isTranscribing = isRetryPending || recording.status === 'TRANSCRIBING';
    const isTranscribed = recording.status === 'TRANSCRIBED';
    const errorMessage = retryError?.message ?? recording.errorMessage;

    return (
        <section className="rounded-2xl border border-border bg-white p-6 sm:p-8">
            <h1 className="text-2xl font-semibold">Recording</h1>
            <p className="mt-2 text-muted-foreground">
                {formatRecordingDate(recording.createdAt)} · {recordingStatusLabel[isTranscribing ? 'TRANSCRIBING' : recording.status]}
            </p>

            <h2 className="mt-6 text-lg font-semibold">Transcript</h2>
            <div aria-live="polite" className="mt-3">
                {isTranscribing ? (
                    <TranscriptionLoading />
                ) : isTranscribed ? (
                    <p className="whitespace-pre-wrap break-words">{recording.transcript || 'No speech was transcribed.'}</p>
                ) : (
                    <>
                        {errorMessage && <p className="mb-3 text-red-800">{errorMessage}</p>}
                        <Button onClick={() => transcribe(id)}>
                            {recording.status === 'FAILED' || errorMessage ? 'Retry transcription' : 'Transcribe'}
                        </Button>
                    </>
                )}
            </div>
            <Link to="/recordings" className="mt-6 inline-block text-sm font-medium text-primary underline">
                Back to recordings
            </Link>
        </section>
    );
}
