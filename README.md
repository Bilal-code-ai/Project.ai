# Samjho AI

Mobile-first Urdu/Roman Urdu AI assistant for Pakistani bills and forms.

## Run locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Environment variables

Copy `.env.example` to `.env.local` when connecting live AI and database services. Never commit `.env.local`.

## Current MVP behavior

The interface accepts an image or PDF, displays readable document text, explains the document in one selected language at a time—Urdu, Roman Urdu, or English—and provides extracted values and a checklist. When Urdu is selected, the main upload, result, voice, and question controls use Urdu script and right-to-left layout. After analysis, the user taps **Play voice explanation** to hear the same explanation aloud in the selected language. The user can type a specific question or record an Urdu/Roman Urdu voice note. The voice note is transcribed by `/api/transcribe`, then answered by `/api/question` in the selected language using the current document context.

The `/api/analyze` route uses the managed multimodal model when the platform runtime is available. It falls back to a clearly marked demo response when the runtime is unavailable. Image understanding and text-PDF parsing are implemented; scanned PDF OCR, permanent persistence, and WhatsApp delivery are future work.

## Product scope

Samjho AI provides guidance only. It does not replace a government office, utility provider, legal advisor, doctor, or payment service. It should never request OTPs, PINs, passwords, or full card details.

## Planned integrations

- Neon PostgreSQL with Prisma
- Private temporary file storage
- Official source/content management
- Human review queue
- GitHub and Vercel deployment

## Friend testing

The current project is saved in the managed workspace and has not been published publicly. The Preview is for the project owner, so a friend needs a deployed URL. The safe sharing path is to connect the project to a private GitHub repository, import it into Vercel, add the AI and speech environment variables only in Vercel's server-side settings, deploy the main branch, and send the resulting HTTPS URL. Never put API keys in the repository, browser code, screenshots, or chat.

For a short test, use redacted bills or sample forms. Ask testers to choose a language before uploading, compare the extracted text with the original, tap **Play voice explanation**, and try both a typed question and a recorded voice note. A public deployment should be done only after confirming the production secrets and privacy settings.
