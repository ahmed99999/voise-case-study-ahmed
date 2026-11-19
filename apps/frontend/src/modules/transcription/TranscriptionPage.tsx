import { useEffect } from 'react';
import { AudioLines, Mic, Square } from 'lucide-react';
import { microphoneStatusLabel } from './types/microphoneStatus.ts';
import { TranscriptionLoading } from './components/TranscriptionLoading';
import { useMicrophone } from './hooks/useMicrophone.ts';
import { useTranscription } from './hooks/useTranscription.ts';
import { Button } from '@/components/ui/button';

export function TranscriptionPage() {
    const {
        mutate: postTranscription,
        isPending: isTranscriptionPending,
        isSuccess: isTranscriptionSuccessful,
        reset: resetTranscription,
        variables: transcriptionVariables,
        error: transcriptionError,
        data: transcription,
    } = useTranscription();

    const {
        dispose: disposeMicrophone,
        error: microphoneError,
        start: startRecording,
        status: microphoneStatus,
        stop: stopRecording,
    } = useMicrophone({ onRecording: postTranscription });

    useEffect(() => disposeMicrophone, [disposeMicrophone]);

    const isRecording = microphoneStatus === 'recording';
    const canStart = microphoneStatus === 'idle' && !isTranscriptionPending;

    const recordingStatusLabel = microphoneStatusLabel[microphoneStatus];

    return (
        <main className="mx-auto max-w-3xl px-5 py-12 sm:px-8 sm:py-20">
            <header className="mb-8">
                <div className="mb-5 inline-flex rounded-xl bg-muted p-3 text-primary">
                    <AudioLines aria-hidden="true" />
                </div>
                <h1 className="text-4xl font-semibold tracking-tight">Voice Notes</h1>
                <p className="mt-3 text-muted-foreground">Record up to two minutes and get a transcript when you stop.</p>
            </header>

            <section aria-label="Recorder" className="rounded-2xl border border-border bg-white p-6 shadow-sm sm:p-8">
                {!isTranscriptionPending && (
                    <p role="status" className="mb-4 flex min-h-6 items-center gap-2 font-medium">
                        {isRecording && <span aria-hidden="true" className="size-2.5 rounded-full bg-red-600" />}
                        {recordingStatusLabel}
                    </p>
                )}
                {isRecording ? (
                    <Button variant="destructive" onClick={stopRecording}>
                        <Square aria-hidden="true" size={16} /> Stop and transcribe
                    </Button>
                ) : (
                    <Button disabled={!canStart} onClick={() => {
                        resetTranscription();
                        void startRecording();
                    }}>
                        <Mic aria-hidden="true" size={16} /> Start recording
                    </Button>
                )}
                <p className="mt-4 text-sm text-muted-foreground">Your audio is sent to Groq for transcription.</p>
                {microphoneError && <p role="alert" className="mt-4 text-red-800">{microphoneError}</p>}
                {transcriptionError && (
                    <div className="mt-4">
                        <p role="alert" className="mb-3 text-red-800">{transcriptionError.message}</p>
                        <Button variant="outline" onClick={() => postTranscription(transcriptionVariables)}>
                            Retry transcription
                        </Button>
                    </div>
                )}
            </section>

            <section aria-labelledby="transcript-heading" className="mt-6 rounded-2xl border border-border bg-white p-6 sm:p-8">
                <h2 id="transcript-heading" className="text-lg font-semibold">Transcript</h2>
                <div aria-live="polite" className="mt-3">
                    {isTranscriptionPending ? (
                        <TranscriptionLoading />
                    ) : (
                        <div className="whitespace-pre-wrap break-words leading-relaxed">
                            {transcription?.text || (
                                <p className="text-muted-foreground">
                                    {isTranscriptionSuccessful ? 'No speech was transcribed.' : 'Your transcript will appear here.'}
                                </p>
                            )}
                        </div>
                    )}
                </div>
            </section>
        </main>
    );
}
