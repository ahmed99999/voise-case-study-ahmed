import { useCallback, useRef, useState } from 'react';
import { startAudioRecording } from '../audio/startAudioRecording';
import type { MicrophoneStatus } from '../types/microphoneStatus.ts';

type MicrophoneState = { status: MicrophoneStatus; error?: string };
type MicrophoneOptions = { onRecording: (file: File) => void };

export function useMicrophone({ onRecording }: MicrophoneOptions) {
    const [state, setState] = useState<MicrophoneState>({ status: 'idle' });
    const active = useRef<ReturnType<typeof startAudioRecording> | null>(null);

    const dispose = useCallback(() => {
        active.current?.dispose();
        active.current = null;
    }, []);

    async function start() {
        if (active.current) return;

        setState({ status: 'requesting' });
        const session = startAudioRecording({
            onStatusChange: status => setState({ status }),
        });
        active.current = session;

        const audio = await session.finished.catch((error: unknown) => {
            if (active.current !== session) return;

            const message = error instanceof Error ? error.message : 'Recording stopped unexpectedly. Try again.';
            setState({ status: 'idle', error: message });
        });

        if (active.current !== session) return;
        active.current = null;
        if (!audio) return;

        setState({ status: 'idle' });
        onRecording(audio);
    }

    return { ...state, start, stop: () => active.current?.stop(), dispose };
}
