import { audioExtensions, audioSchema, getAudioExtension, maxAudioBytes } from '@voice/contracts';

const maxDurationMs = 120_000;
const chunkIntervalMs = 1_000;

type RecordingStatus = 'recording' | 'stopping';
type RecordingOptions = { onStatusChange: (status: RecordingStatus) => void };

export function startAudioRecording({ onStatusChange }: RecordingOptions) {
    let disposed = false;
    let recorder: ReturnType<typeof recordAudio> | undefined;

    async function capture() {
        if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
            throw new Error('Microphone recording is unavailable. Open the app on localhost or HTTPS in a supported browser.');
        }

        const mimeType = Object.keys(audioExtensions).find(type => MediaRecorder.isTypeSupported(type));
        if (!mimeType) {
            throw new Error('This browser does not support a compatible recording format.');
        }

        const stream = await navigator.mediaDevices.getUserMedia({ audio: true }).catch((error: unknown) => {
            if (error instanceof DOMException && error.name === 'NotAllowedError') {
                throw new Error('Microphone permission was denied. Allow access in your browser and try again.');
            }

            throw new Error('The microphone could not be started. Check that it is connected and available.');
        });

        try {
            // The browser may grant permission after the page has unmounted.
            if (disposed) return;

            recorder = recordAudio(stream, mimeType, onStatusChange);
            onStatusChange('recording');
            return await recorder.finished;
        } finally {
            stream.getTracks().forEach(track => track.stop());
        }
    }

    return {
        finished: capture(),
        stop: () => recorder?.stop(),
        dispose() {
            disposed = true;
            recorder?.dispose();
        },
    };
}

function recordAudio(stream: MediaStream, mimeType: string, onStatusChange: RecordingOptions['onStatusChange']) {
    const recorder = new MediaRecorder(stream, { mimeType });
    const chunks: Blob[] = [];
    let size = 0;

    function stop() {
        if (recorder.state === 'inactive') return;
        recorder.stop();
        onStatusChange('stopping');
    }

    let dispose: () => void = () => {};
    let timer: number | undefined;
    const finished = new Promise<File | undefined>((resolve, reject) => {
        dispose = () => resolve(undefined);

        recorder.ondataavailable = ({ data }) => {
            if (data.size === 0) return;

            size += data.size;
            if (size > maxAudioBytes) {
                reject(new Error('The recording exceeds 10 MB. Try a shorter recording.'));
                return;
            }

            chunks.push(data);
        };
        recorder.onerror = () => reject(new Error('Recording stopped unexpectedly. Try recording again.'));
        recorder.onstop = () => {
            const type = recorder.mimeType || mimeType;
            const file = new File(chunks, `recording.${getAudioExtension(type)}`, { type });
            const audio = audioSchema.safeParse(file);

            if (audio.success) resolve(audio.data);
            else reject(new Error(audio.error.issues[0].message));
        };

        recorder.start(chunkIntervalMs);
        timer = window.setTimeout(stop, maxDurationMs);
    }).finally(() => {
        window.clearTimeout(timer);
        recorder.ondataavailable = null;
        recorder.onerror = null;
        recorder.onstop = null;
        if (recorder.state !== 'inactive') recorder.stop();
    });

    return { stop, finished, dispose };
}
