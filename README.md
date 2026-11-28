# Voice Diary

Voice Diary is a self-hosted diary. Write, record voice notes, or do both in the same entry. With transcription enabled, Voice Diary automatically adds the transcript to your entry.

Your entries live in your Supabase project and recordings in your Cloudflare R2 bucket. Only email addresses you approve can sign in, and each user can see only their own entries. Voice Diary sends the audio to OpenAI when it transcribes a voice note.

![All entries on desktop, with Insights, tags and the calendar](docs/screenshots/desktop-en-dark.png)

## Try it locally

The demo comes with sample entries and runs without Cloudflare, Google, or OpenAI accounts. Start Docker, then run these commands with pnpm.

```bash
pnpm install
pnpm bootstrap
pnpm dev
```

Open [https://localhost:3443](https://localhost:3443) and sign in as `demo@voice-diary.test`. Find the sign-in link in [Mailpit](http://127.0.0.1:54324).

## Self-hosting

Deploy Voice Diary to your Cloudflare account, connect Supabase and R2, and configure who can sign in. [Self-hosting guide](docs/self-hosting.md)

## Import from Journey

Bring over your entries' text, dates, and tags from a Journey export. [Journey import guide](docs/importing-from-journey.md)

## Development

Enable local transcription or Google sign-in, manage demo data, and see how voice notes are saved. [Development guide](docs/development.md)

## On mobile

<p align="center">
  <img src="docs/screenshots/mobile-home-en-dark.png" alt="Home on a phone" width="280">
  &nbsp;&nbsp;
  <img src="docs/screenshots/mobile-entry-en-dark.png" alt="An entry with its voice note and transcript on a phone" width="280">
</p>
