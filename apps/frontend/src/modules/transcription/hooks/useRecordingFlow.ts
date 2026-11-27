import { useReducer } from 'react';
import type { RecordingFlowState } from '../types/recordingFlow.ts';

type RecordingFlowEvent =
    | { type: 'start' | 'recorderStarted' | 'recorderStopping' | 'audioReady' | 'retry' }
    | { type: 'captureFailed'; error: string }
    | { type: 'submissionFailed'; error: string; audio: File }
    | { type: 'saved'; recordingId: string };

function canStartRecording(state: RecordingFlowState) {
    return state.status === 'idle' || state.status === 'captureFailed' || state.status === 'submissionFailed';
}

function recordingFlowReducer(state: RecordingFlowState, event: RecordingFlowEvent): RecordingFlowState {
    switch (event.type) {
        case 'start':
            return canStartRecording(state)
                ? { status: 'requestingPermission' }
                : state;
        case 'recorderStarted':
            return state.status === 'requestingPermission' ? { status: 'recording' } : state;
        case 'recorderStopping':
            return state.status === 'recording' ? { status: 'finalizing' } : state;
        case 'audioReady':
            return state.status === 'recording' || state.status === 'finalizing' ? { status: 'submitting' } : state;
        case 'retry':
            return state.status === 'submissionFailed' ? { status: 'submitting' } : state;
        case 'captureFailed':
            return state.status === 'requestingPermission' || state.status === 'recording' || state.status === 'finalizing'
                ? { status: 'captureFailed', error: event.error }
                : state;
        case 'submissionFailed':
            return state.status === 'submitting'
                ? { status: 'submissionFailed', error: event.error, audio: event.audio }
                : state;
        case 'saved':
            return state.status === 'submitting' ? { status: 'saved', recordingId: event.recordingId } : state;
    }
}

export function useRecordingFlow() {
    const [state, dispatch] = useReducer(recordingFlowReducer, { status: 'idle' });
    return { state, dispatch, canStart: canStartRecording(state) };
}
