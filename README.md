# Samjho AI

Samjho AI is a mobile-first Pakistani document assistant for bills, forms, notices, and official documents. Users can upload an image or PDF, view readable document text, receive an explanation in one selected language, play the explanation aloud, and ask a document-specific typed or recorded voice question.

## Run locally

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open `http://localhost:3000`.

## Live environment variables

The production app must have a live AI provider. It no longer returns a fake demo response when AI credentials are missing.

```env
GEMINI_API_KEY=
SAMJHO_LLM_MODEL=gemini-4-hydrogen

TRANSCRIPTION_API_URL=https://api.openai.com/v1
TRANSCRIPTION_API_KEY=
TRANSCRIPTION_MODEL=whisper-1

NEXT_PUBLIC_APP_URL=https://your-domain.example
DATABASE_URL=
```

`GEMINI_API_KEY` is used only on the server for document analysis and document-specific questions. Never prefix it with `NEXT_PUBLIC_`, commit it to GitHub, or place it in frontend code.

Voice-note transcription uses the OpenAI-compatible transcription variables when they are present. Direct Gemini transcription is also attempted when only `GEMINI_API_KEY` is available, but a dedicated transcription provider is recommended for consistent browser-recorded audio support.

The managed Manus preview can continue using `BUILT_IN_FORGE_API_URL` and `BUILT_IN_FORGE_API_KEY`. Those variables are compatibility options for the managed runtime and are not required for a Vercel deployment that uses direct Gemini.

## Production behavior

The `/api/analyze` route accepts images and PDFs up to 10 MB. Text-based PDFs are parsed on the server. Images and PDFs are sent to the configured live model for structured extraction. If no live AI credential is configured, the route returns a configuration error instead of a demo result.

The `/api/question` route answers questions using the current document text and selected language. It does not invent missing fees, deadlines, legal decisions, payment instructions, or required documents.

The `/api/transcribe` route accepts recorded voice notes up to 25 MB. It uses the configured transcription provider and returns a transcription for the document question flow. Browser speech playback uses `window.speechSynthesis` and does not need an API key.

The `/api/health` route reports whether AI and transcription credentials are configured. It never returns secret values. A database value may be present while the application remains stateless because persistence code has not yet been added.

## Deployment

Read [PRODUCTION_DEPLOYMENT_GUIDE.md](./PRODUCTION_DEPLOYMENT_GUIDE.md) for the exact Google AI Studio, Vercel, Neon, and custom-domain sequence.

## Product safety

Samjho AI provides guidance only. It does not replace a government office, utility provider, legal advisor, doctor, or payment service. It must never request OTPs, PINs, passwords, or full card details. Test with redacted documents before sharing the public URL.

## Current limits

The current application does not yet provide accounts, saved document history, private object storage, or automatic deletion workflows. Adding Neon alone does not create those features. Persistence requires a Prisma schema, migrations, server-side save/read/delete routes, retention rules, and an authentication decision.


<!-- Deployment sync marker: latest production source is the live Samjho AI implementation. -->
