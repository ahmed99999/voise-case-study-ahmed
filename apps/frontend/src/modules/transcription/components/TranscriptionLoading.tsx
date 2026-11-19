import { LoaderCircle } from 'lucide-react';

export function TranscriptionLoading() {
    return (
        <div className="flex min-h-20 items-center gap-3 rounded-lg bg-muted px-4 py-3 text-foreground">
            <LoaderCircle aria-hidden="true" className="size-5 shrink-0 text-primary motion-safe:animate-spin" />
            <p className="font-medium">Transcribing your recording…</p>
        </div>
    );
}
