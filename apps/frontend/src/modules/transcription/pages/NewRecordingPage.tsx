import { useNavigate } from '@tanstack/react-router';
import { useEffect } from 'react';
import { AudioLines, Mic, Square } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { microphoneStatusLabel } from '../types/microphoneStatus.ts';
import { useCreateRecording } from '../hooks/useCreateRecording';
import { useMicrophone } from '../hooks/useMicrophone.ts';
import { TranscriptionLoading } from '../components/TranscriptionLoading';

export function NewRecordingPage() {
    const navigate = useNavigate();
    const {
        mutate: createRecording,
        isPending: isUploadPending,
        error: uploadError,
        reset: resetUpload,
        variables: uploadedAudio,
    } = useCreateRecording();

    function saveRecording(audio: File) {
        createRecording(audio, {
            onSuccess: recording => {
                void navigate({ to: '/recordings/$recordingId', params: { recordingId: recording.id } });
            },
        });
    }

    const {
        dispose: disposeMicrophone,
        error: microphoneError,
        start: startRecording,
        status: microphoneStatus,
        stop: stopRecording,
    } = useMicrophone({ onRecording: saveRecording });

    useEffect(() => disposeMicrophone, [disposeMicrophone]);

    function beginRecording() {
        resetUpload();
        void startRecording();
    }

    const isRecording = microphoneStatus === 'recording';
    const canStart = microphoneStatus === 'idle' && !isUploadPending;

    const recordingStatusLabel = microphoneStatusLabel[microphoneStatus];

    return (
        <>
            <header className="mb-8">
                <div className="mb-5 inline-flex rounded-xl bg-muted p-3 text-primary">
                    <AudioLines aria-hidden="true" />
                </div>
                <h1 className="text-4xl font-semibold tracking-tight">Voice Notes</h1>
                <p className="mt-3 text-muted-foreground">Record up to two minutes and get a transcript when you stop.</p>
            </header>

            <section aria-label="Recorder" className="rounded-2xl border border-border bg-white p-6 shadow-sm sm:p-8">
                <div aria-live="polite" className="mb-4">
                    {isUploadPending ? (
                        <TranscriptionLoading />
                    ) : (
                        <p className="flex min-h-6 items-center gap-2 font-medium">
                            {isRecording && <span aria-hidden="true" className="size-2.5 rounded-full bg-red-600" />}
                            {recordingStatusLabel}
                        </p>
                    )}
                </div>
                {isRecording ? (
                    <Button variant="destructive" onClick={stopRecording}>
                        <Square aria-hidden="true" size={16} /> Stop and transcribe
                    </Button>
                ) : (
                    <Button disabled={!canStart} onClick={beginRecording}>
                        <Mic aria-hidden="true" size={16} /> Start recording
                    </Button>
                )}
                <p className="mt-4 text-sm text-muted-foreground">Your audio is sent to Groq for transcription.</p>
                {microphoneError && <p role="alert" className="mt-4 text-red-800">{microphoneError}</p>}
                {uploadError && (
                    <div className="mt-4">
                        <p role="alert" className="mb-3 text-red-800">{uploadError.message}</p>
                        <Button variant="outline" onClick={() => uploadedAudio && saveRecording(uploadedAudio)}>
                            Retry upload
                        </Button>
                    </div>
                )}
            </section>
        </>
    );
}
