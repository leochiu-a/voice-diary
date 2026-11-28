# Development

`pnpm bootstrap` starts Supabase in Docker, initializes the database with the migrations, and applies `supabase/seed.sql` to allow the demo account to sign in. It creates `.env.local` if needed and fills the demo diary. Run it again to reset that diary. [Try the local demo](../README.md#try-it-locally)

## Local settings and data

- **Transcription.** Set `OPENAI_API_KEY` in `.env.local`, or run the first bootstrap as `OPENAI_API_KEY=sk-... pnpm bootstrap`. Without a key, voice notes are saved without a transcript. Once you set a key, use **Add Text to Entry** in the voice note's menu to transcribe it.
- **Your own email.** Add your address to the local database with `pnpm supabase db query --local "insert into public.allowed_emails values ('you@gmail.com')"` and to the comma-separated `ALLOWED_EMAILS` list in `.env.local`. [How the sign-in lists work](self-hosting.md#who-can-sign-in)
- **Fake entries.** `pnpm seed --email you@gmail.com --apply` replaces a local account's entries with invented ones. With an OpenAI key set, add `--voice 2` to attach spoken voice notes to the two newest entries. The command only accepts a local database.
- **Migrations.** `pnpm supabase migration up --local` applies new migrations and keeps your data. To rebuild the database from scratch, run `pnpm supabase db reset` and then `pnpm bootstrap`. If the browser shows an empty diary after a reset, sign out and back in. Supabase still accepts the old session's signature, but the account it points to was removed by the reset.
- **Audio.** The local R2 bucket lives under `.wrangler/state`. A database reset leaves the audio there. Delete that directory to clear local audio too.
- **HTTPS.** The dev server uses a certificate from mkcert so the browser can access the microphone. On macOS, the first run may ask for your password to trust it.
- **Supabase Studio.** The database GUI runs at [http://127.0.0.1:54323](http://127.0.0.1:54323). Analytics is disabled in `supabase/config.toml` because it runs out of memory on Docker Desktop's default settings.

Git ignores `.env.local`. Store production values in the Worker's secrets. [Deployment instructions](self-hosting.md#configure-and-deploy-the-worker)

## Commands

| Command                       | What it does                       |
| ----------------------------- | ---------------------------------- |
| `pnpm test --run`             | Runs Vitest once                   |
| `pnpm lint`                   | Runs oxlint                        |
| `pnpm fmt` / `pnpm fmt:check` | Formats or checks files with oxfmt |
| `pnpm build`                  | Builds the Worker into `dist/`     |
| `pnpm preview`                | Runs that build locally            |

## Google sign-in locally

Local sign-in uses an emailed link by default. To enable Google sign-in, follow these steps.

1. Set up the OAuth consent screen and create a **Web application** OAuth client. Add `http://127.0.0.1:54321/auth/v1/callback` under **Authorized redirect URIs** and add your Google account under **Audience → Test users** if the app is in Testing. [Google Cloud Console credentials](https://console.cloud.google.com/apis/credentials)
2. Copy the template, then fill in the OAuth client ID and secret in `supabase/.env`. Git ignores this file. Its `SUPABASE_AUTH_EXTERNAL_GOOGLE_ENABLED=true` setting enables Google locally.

   ```bash
   cp supabase/.env.example supabase/.env
   ```

3. Add your Google email address to both lists described under **Your own email** above.
4. Restart Supabase to load the settings.

   ```bash
   pnpm supabase stop && pnpm supabase start
   ```

The login page now shows **Continue with Google** under the email form. If Google reports `redirect_uri_mismatch`, check the callback URI in step 1. If Google blocks access while the app is in Testing, check that the account is a test user.

## Architecture

- TanStack Start serves routes from `src/routes` and server functions from `src/server`, with session middleware in `src/start.ts`. The app uses TanStack Query and Vite builds it for a Cloudflare Worker.
- Supabase provides sign-in and Postgres. Row-level security limits each user to their own entries.
- Cloudflare R2 stores audio through the Worker's `RECORDINGS` binding.
- OpenAI's `gpt-transcribe` model converts voice notes to text.

### How a voice note is saved

1. The browser records with `MediaRecorder` and shows the voice note from the local audio while the upload runs.
2. The browser uploads the audio to `/audio/<key>` (`src/routes/audio/$.ts`). The route checks that the key starts with the user's ID and writes the audio to R2. Playback uses the same URL.
3. `saveRecording` checks the size (25 MB max) and inserts a `recordings` row. `transcribeRecording` transcribes the audio and adds the text to the entry. If transcription fails, the recording is kept and its menu offers **Add Text to Entry**.
