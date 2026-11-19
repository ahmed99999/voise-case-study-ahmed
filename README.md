# Voice Notes

Record audio from your microphone and get a transcript when you stop. The recorder stops automatically after two minutes. If transcription fails, you can retry the same recording while the page is open.

## Run locally

Requires Node.js 24 and pnpm 11.24.0.

```sh
pnpm install
cp apps/backend/.env.example apps/backend/.env
```

Create a [Groq API key](https://console.groq.com/keys) and set it in `apps/backend/.env`.

```dotenv
GROQ_API_KEY=gsk_replace_me
```

Run `pnpm dev` and open the localhost URL printed by Vite. Allow microphone access, record a short sentence, then select **Stop and transcribe**. Use localhost or HTTPS for microphone access.

## Checks

```sh
pnpm check
pnpm test
pnpm build
```

The API tests exercise the Hono route with a stub transcription service. The frontend recorder tests use a fake microphone. Both run without credentials.

## Architecture

- `apps/frontend` uses React, Vite, shadcn/ui conventions, and TanStack Query. MediaRecorder collects the audio and a mutation uses the Orval-generated Axios client for upload and retry.
- `apps/backend` exposes `POST /api/transcriptions`. It accepts multipart form data with an `audio` file and returns `{ "text": "..." }`. Vite proxies requests under `/api` to Hono locally. The API uses Axios to send the file to Groq Whisper Large v3 Turbo with the server-side key.
- The API entry point mounts the transcription API and starts Hono. Each endpoint owns its contract, handler, and tests under the feature’s `api/` directory. The transcription route limits the request body, validates the upload with Zod, and calls `TranscriptionService`. Services return a shared `Result`, which the route translates into an HTTP response. A single Groq service owns the Axios client, and `apps/backend/src/features/transcription/repository` is reserved for persistence.
- `packages/contracts` shares Zod validation for audio and JSON responses. The API independently enforces the upload limit.

## Trade-offs and next steps

This first version holds recordings and transcripts in browser memory. Reloading clears them. Audio is sent to Groq for transcription. The app caps uploads at 10 MiB, accepts browser recordings in WebM, MP4, or Ogg, and gives the upstream request 30 seconds. Files are buffered for this short, single-request flow. Provider quotas also apply.

For history, use Prisma and Postgres for recording metadata, transcript text, and processing status, with object storage for the audio. Save the audio before transcription so a provider failure can be retried from history. Add ownership checks before exposing personal recordings to multiple users.

## OpenAPI and client generation

The running API serves the spec at `/api/openapi.json`. After changing the route contract, run `pnpm client:generate` from the workspace root. This exports `apps/backend/openapi.json` and regenerates the Axios client under `apps/frontend/src/clients/transcriptions/generated`. Generation works offline with dependencies installed and requires no API key or running server. Include both generated files when changing the contract.
