import { Link } from '@tanstack/react-router';
import { useRecordings } from '../hooks/useRecordings';
import { recordingStatusLabel } from '../types/recordingStatus';
import { formatRecordingDate } from '../utils/formatRecordingDate';

export function RecordingsPage() {
    const { data: recordings, error, isPending } = useRecordings();

    return (
        <section className="rounded-2xl border border-border bg-white p-6 sm:p-8">
            <h1 className="text-2xl font-semibold">Recordings</h1>
            {isPending && <p role="status" className="mt-4">Loading recordings…</p>}
            {error && <p role="alert" className="mt-4 text-red-800">{error.message}</p>}
            {recordings?.length === 0 && (
                <p className="mt-4 text-muted-foreground">
                    No recordings yet. <Link to="/" className="font-medium text-primary underline">Record your first note</Link>.
                </p>
            )}
            {recordings && recordings.length > 0 && (
                <ul className="mt-4 divide-y divide-border">
                    {recordings.map(recording => (
                        <li key={recording.id}>
                            <Link
                                to="/recordings/$recordingId"
                                params={{ recordingId: recording.id }}
                                className="flex flex-wrap items-center justify-between gap-2 py-4 hover:text-primary"
                            >
                                <time dateTime={recording.createdAt} className="font-medium">{formatRecordingDate(recording.createdAt)}</time>
                                <span className="text-sm text-muted-foreground">{recordingStatusLabel[recording.status]}</span>
                            </Link>
                        </li>
                    ))}
                </ul>
            )}
        </section>
    );
}
