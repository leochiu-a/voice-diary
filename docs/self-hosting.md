# Self-hosting

Voice Diary uses a Cloudflare Worker for pages and server functions, Supabase for sign-in and entries, and Cloudflare R2 for recordings. OpenAI transcribes the recordings. Install the project dependencies with `pnpm install` before deploying.

## Set up Supabase

The Worker is configured to run near Supabase in Tokyo (`aws:ap-northeast-1`) because a page makes several database calls in sequence. If you choose a different Supabase region, update `placement` in the Worker configuration accordingly. Cloudflare serves the built assets in `dist/client` directly. [Worker configuration](../wrangler.jsonc)

1. Create the Supabase project and apply the migrations.

   ```bash
   pnpm supabase login
   pnpm supabase link --project-ref <project-ref>
   pnpm supabase db push
   ```

2. Run the following SQL in your project for each account you want to allow.

   ```sql
   insert into public.allowed_emails (email) values ('you@gmail.com');
   ```

3. Under **Authentication → Hooks**, add a **Before User Created** hook of type Postgres using `public.restrict_signups`.

## Set up Google sign-in

1. Set up the OAuth consent screen and create a **Web application** OAuth client. Add Supabase's callback, `https://<project-ref>.supabase.co/auth/v1/callback`, under **Authorized redirect URIs**. [Google Cloud Console credentials](https://console.cloud.google.com/apis/credentials)
2. In Supabase under **Authentication → Sign In / Providers → Google**, enable Google and paste the client ID and secret. Leave email sign-up off.
3. If the OAuth app is in Testing, add each diary user under **Audience → Test users**.

## Configure and deploy the Worker

1. Sign in with `pnpm dlx wrangler login` and replace the custom domain in `wrangler.jsonc` with a domain in your Cloudflare account.
2. Create the R2 bucket before the first deploy to set its location to Asia-Pacific. A deploy can create a missing bucket without a location hint, and R2 only uses the hint on creation. The Worker accesses the bucket through the `RECORDINGS` binding without separate R2 tokens or CORS rules.

   ```bash
   pnpm dlx wrangler r2 bucket create voice-diary-audio --location apac
   ```

3. Set each value from the environment template with `pnpm dlx wrangler secret put <NAME>`. Get the Supabase URL and publishable key from the project dashboard, create an OpenAI key for transcription, and set `ALLOWED_EMAILS` to a comma-separated list of the approved email addresses. [Environment template](../.env.example) · [OpenAI API keys](https://platform.openai.com/api-keys)
4. Deploy the app.

   ```bash
   pnpm run deploy
   ```

5. In Supabase under **Authentication → URL Configuration**, set **Site URL** to the deployed app URL and add the app URL followed by `/auth/callback` to **Redirect URLs**.

## Who can sign in

Add each approved email address to both app-level lists, and to Google's test user list when the OAuth app is in Testing.

| List                                  | What it controls                                                                 |
| ------------------------------------- | -------------------------------------------------------------------------------- |
| `public.allowed_emails` table         | The **Before User Created** hook rejects new accounts with other email addresses |
| `ALLOWED_EMAILS` environment variable | The app signs out any account outside this list, including existing accounts     |
| Google OAuth **Test users**           | Google limits sign-in to test users while the OAuth app is in Testing            |

Keep the database list and the environment variable per environment. Google's test user list also applies locally if you enable Google sign-in there. [Local Google sign-in](development.md#google-sign-in-locally)

## Add to Home Screen on iOS

Open the deployed app in Safari, let the page load for a few seconds, then choose **Share → Add to Home Screen** and keep **Open as Web App** on. Sign in again from the Home Screen app. iOS saves the launch image for whichever appearance, light or dark, is active when you add the app.
