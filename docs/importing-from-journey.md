# Import from Journey

The importer copies each entry's text, date, and tags from a Journey export. It skips photos, voice notes, places, weather, and moods. [Journey](https://journey.cloud)

1. In Journey for Mac or iPhone, go to **Settings → Data & Cloud Services**, select your sync service, and choose **Export/Backup**. Unzip the export.
2. Sign in to Voice Diary once to create the destination account.
3. Preview the import with the destination account's email. Replace `./journey-export` with a folder of exported entries or the path to a merged JSON file.

   ```bash
   pnpm import:journey ./journey-export --email you@gmail.com
   ```

4. Run it again with `--apply` and the target Supabase project's URL and secret key. For a local project, get these values with `pnpm supabase status`.

   ```bash
   SUPABASE_URL="https://your-project.supabase.co" SUPABASE_SECRET_KEY="your-secret-key" \
     pnpm import:journey ./journey-export --email you@gmail.com --apply
   ```

The importer writes entries as the destination user under the app's row-level security rules. It uses the time zone in each entry to keep the original diary date. Re-running the import skips entries already imported.
