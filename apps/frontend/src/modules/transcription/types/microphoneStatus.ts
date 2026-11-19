export type MicrophoneStatus = 'idle' | 'requesting' | 'recording' | 'stopping';

export const microphoneStatusLabel: Record<MicrophoneStatus, string> = {
    idle: 'Ready to record',
    requesting: 'Waiting for microphone permission…',
    recording: 'Recording',
    stopping: 'Finishing recording…',
};
