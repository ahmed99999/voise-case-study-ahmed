import { useNavigate } from '@tanstack/react-router';
import { useEffect, useRef } from 'react';
import { AudioLines, Mic, Square } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { startAudioRecording } from '../audio/startAudioRecording';
import { useCreateRecording } from '../hooks/useCreateRecording';
import { useRecordingFlow } from '../hooks/useRecordingFlow';
import { TranscriptionLoading } from '../components/TranscriptionLoading';
import { recordingFlowStatusLabel } from '../types/recordingFlow.ts';

type RecordingOperation = { session?: ReturnType<typeof startAudioRecording> };

export function NewRecordingPage() {
    const navigate = useNavigate();

    const { state, dispatch, canStart } = useRecordingFlow();
    const { mutateAsync: createRecording } = useCreateRecording({
        onSuccess: async (recording) => {
            await navigate({ to: '/recordings/$recordingId', params: { recordingId: recording.id } });
        }
    });
    const active = useRef<RecordingOperation | null>(null);

    // cleanup the audio from the browser memory
    useEffect(() => () => {
        const operation = active.current;
        active.current = null;
        operation?.session?.dispose();
    }, []);

    async function submitRecording(audio: File, operation: RecordingOperation) {
        try {
            const recording = await createRecording(audio);
            if (active.current === operation) {
                dispatch({ type: 'saved', recordingId: recording.id });
            }
        } catch (error) {
            if (active.current !== operation) return;
            active.current = null;
            dispatch({
                type: 'submissionFailed',
                error: error instanceof Error ? error.message : 'The recording could not be uploaded.',
                audio,
            });
        }
    }

    function handleCapturedAudio(operation: RecordingOperation, audio: File | undefined) {
        if (active.current !== operation || !audio) return;

        delete operation.session;
        dispatch({ type: 'audioReady' });
        void submitRecording(audio, operation);
    }

    function handleCaptureFailure(operation: RecordingOperation, error: unknown) {
        if (active.current !== operation) return;

        active.current = null;
        dispatch({
            type: 'captureFailed',
            error: error instanceof Error ? error.message : 'Recording stopped unexpectedly. Try again.',
        });
    }

    function startRecording() {
        if (active.current || !canStart) return;

        const operation: RecordingOperation = {};
        active.current = operation;
        dispatch({ type: 'start' });

        const session = startAudioRecording({
            onStatusChange: status => {
                if (active.current !== operation) return;
                dispatch({ type: status === 'recording' ? 'recorderStarted' : 'recorderStopping' });
            },
        });
        operation.session = session;

        void session.finished.then(
            audio => handleCapturedAudio(operation, audio),
            error => handleCaptureFailure(operation, error),
        );
    }

    function retryUpload() {
        if (active.current || state.status !== 'submissionFailed') return;

        const operation: RecordingOperation = {};
        active.current = operation;
        dispatch({ type: 'retry' });
        void submitRecording(state.audio, operation);
    }

    const isRecording = state.status === 'recording';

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
                    {state.status === 'submitting' ? (
                        <TranscriptionLoading />
                    ) : (
                        <p className="flex min-h-6 items-center gap-2 font-medium">
                            {isRecording && <span aria-hidden="true" className="size-2.5 rounded-full bg-red-600" />}
                            {recordingFlowStatusLabel[state.status]}
                        </p>
                    )}
                </div>
                {isRecording ? (
                    <Button variant="destructive" onClick={() => active.current?.session?.stop()}>
                        <Square aria-hidden="true" size={16} /> Stop and transcribe
                    </Button>
                ) : (
                    <Button disabled={!canStart} onClick={startRecording}>
                        <Mic aria-hidden="true" size={16} /> Start recording
                    </Button>
                )}
                <p className="mt-4 text-sm text-muted-foreground">Your audio is sent to Groq for transcription.</p>
                {state.status === 'captureFailed' && (
                    <p role="alert" className="mt-4 text-red-800">{state.error}</p>
                )}
                {state.status === 'submissionFailed' && (
                    <div className="mt-4">
                        <p role="alert" className="mb-3 text-red-800">{state.error}</p>
                        <Button variant="outline" onClick={retryUpload}>
                            Retry upload
                        </Button>
                    </div>
                )}
            </section>
        </>
    );
}
