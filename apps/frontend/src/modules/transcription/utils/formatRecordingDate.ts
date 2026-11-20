const recordingDate = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' });

export function formatRecordingDate(createdAt: string) {
    return recordingDate.format(new Date(createdAt));
}
