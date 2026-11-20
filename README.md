# Voice Notes

Record up to two minutes of audio, get a transcript, and revisit saved recordings. If transcription fails, retry from the recording page using the saved audio.

## Run locally

Requires Node.js 24, pnpm 11.24.0, and Docker running through OrbStack or Docker Desktop. Run the commands below from the repo root.

1. Install dependencies and configure the backend environment.

   ```sh
   pnpm install
   cp -n apps/backend/.env.example apps/backend/.env
   ```

   Set `GROQ_API_KEY` in `apps/backend/.env` using a [Groq API key](https://console.groq.com/keys). If you already have an env file, keep your key and add these settings if they are missing:

   ```dotenv
   DATABASE_URL=postgresql://voice:voice@localhost:5433/voice_notes
   RECORDINGS_DIRECTORY=./data/recordings
   ```

2. Start PostgreSQL and apply the migration.

   ```sh
   docker compose up -d --wait postgres
   pnpm db:migrate
   ```

3. Start the frontend and backend.

   ```sh
   pnpm dev
   ```

Open the localhost URL printed by Vite, allow microphone access, and select **Stop and transcribe** when you’re done.

## Architecture and trade-offs

- React and code-based TanStack Router handle navigation. TanStack Query uses an Orval-generated Axios client to call the Hono API.
- Prisma and Postgres store recording IDs, metadata, status, and transcripts. Audio lives in a configurable server directory. This demo has a single shared history.
- A single upload saves the audio and waits for Groq. The recorder page shows progress, then opens the saved recording without reloading. If Groq fails, the same response carries the recording ID and failure status so the user can retry.
- Waiting in one request keeps the short-audio flow simple. The user waits on the recorder page, and Groq has a 30-second deadline. For longer jobs or automatic recovery after a restart, I’d return the ID immediately, let a background worker process a durable queue, and have the detail page poll for the result.

## Checks

```sh
pnpm check
pnpm test
pnpm build
```

The tests use a fake microphone and stubbed backend dependencies. The API serves OpenAPI at `/api/openapi.json`. Run `pnpm client:generate` after changing an API contract.
