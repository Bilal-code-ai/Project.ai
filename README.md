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

The interface accepts an image or PDF, displays readable document text, explains the document in Urdu, Roman Urdu, or English, provides extracted values and a checklist, and offers browser audio playback. After analysis, a user can type a specific question or record an Urdu/Roman Urdu voice note. The voice note is transcribed by `/api/transcribe`, then answered by `/api/question` using the current document context.

The `/api/analyze` route uses the managed multimodal model when the platform runtime is available. It falls back to a clearly marked demo response when the runtime is unavailable. Image understanding and text-PDF parsing are implemented; scanned PDF OCR, permanent persistence, and WhatsApp delivery are future work.

## Product scope

Samjho AI provides guidance only. It does not replace a government office, utility provider, legal advisor, doctor, or payment service. It should never request OTPs, PINs, passwords, or full card details.

## Planned integrations

- Neon PostgreSQL with Prisma
- Private temporary file storage
- Official source/content management
- Human review queue
- GitHub and Vercel deployment
