import { Link, Outlet, createRootRoute, createRoute, createRouter } from '@tanstack/react-router';
import { NewRecordingPage } from './modules/transcription/pages/NewRecordingPage';
import { RecordingPage } from './modules/transcription/pages/RecordingPage';
import { RecordingsPage } from './modules/transcription/pages/RecordingsPage';

function AppLayout() {
    return (
        <main className="mx-auto max-w-3xl px-5 py-12 sm:px-8 sm:py-16">
            <nav aria-label="Main navigation" className="mb-8 flex gap-5 text-sm font-medium">
                <Link to="/" activeOptions={{ exact: true }} activeProps={{ className: 'text-primary underline' }}>
                    New recording
                </Link>
                <Link to="/recordings" activeProps={{ className: 'text-primary underline' }}>
                    Recordings
                </Link>
            </nav>
            <Outlet />
        </main>
    );
}

const rootRoute = createRootRoute({ component: AppLayout });
const newRecordingRoute = createRoute({ getParentRoute: () => rootRoute, path: '/', component: NewRecordingPage });
const recordingsRoute = createRoute({ getParentRoute: () => rootRoute, path: '/recordings', component: RecordingsPage });
const recordingRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: '/recordings/$recordingId',
    component: RecordingPage,
});

export const router = createRouter({ routeTree: rootRoute.addChildren([newRecordingRoute, recordingsRoute, recordingRoute]) });

declare module '@tanstack/react-router' {
    interface Register {
        router: typeof router;
    }
}
