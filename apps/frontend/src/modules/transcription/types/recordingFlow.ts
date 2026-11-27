export type RecordingFlowState =
    | { status: 'idle' | 'requestingPermission' | 'recording' | 'finalizing' | 'submitting' }
    | { status: 'captureFailed'; error: string }
    | { status: 'submissionFailed'; error: string; audio: File }
    | { status: 'saved'; recordingId: string };

export const recordingFlowStatusLabel = {
    idle: 'Ready to record',
    requestingPermission: 'Waiting for microphone permission…',
    recording: 'Recording',
    finalizing: 'Finishing recording…',
    submitting: 'Submitting recording…',
    captureFailed: 'Ready to record',
    submissionFailed: 'Ready to record',
    saved: 'Recording saved',
} satisfies Record<RecordingFlowState['status'], string>;
