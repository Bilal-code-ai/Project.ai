# Samjho AI production deployment guide

Samjho AI is ready for live AI configuration, but it is not a finished production platform until the Vercel environment is configured and the persistence decision is implemented. The repository contains no fake document result now. If live AI is missing, the API returns a configuration error.

## What has already been prepared

The repository now includes these production changes:

- Direct server-side Gemini API support through `GEMINI_API_KEY`.
- The existing managed AI runtime remains available for the Manus preview.
- `/api/analyze` and `/api/question` no longer return demo answers.
- `/api/transcribe` supports an OpenAI-compatible speech provider and attempts direct Gemini transcription when only `GEMINI_API_KEY` is available.
- Browser recording selects a supported audio MIME type instead of forcing one format.
- `/api/health` reports safe configuration status without exposing keys.
- `.env.example` lists the runtime variables without secret values.

The code is on the `main` branch of `https://github.com/Bilal-code-ai/Project.ai` after these changes are committed and pushed.

## Important service responsibilities

Use each service for the job it actually performs:

| Service | Purpose | Required for the current workflow |
|---|---|---:|
| Google Gemini API | Reads document images and PDFs, creates explanations, answers document questions | Yes |
| Speech transcription provider | Converts a recorded voice note into text | Yes for reliable voice-note questions |
| Vercel | Runs the Next.js website and API routes | Yes for public hosting |
| Neon PostgreSQL | Stores structured application data | No until persistence code is added |
| Object storage | Stores uploaded files privately when permanent storage is needed | No for the current in-memory request flow |
| Domain registrar | Controls DNS for your custom domain | Only when adding a custom domain |

Neon is a database. It is not a file-storage service. Do not store large uploaded PDFs or images in a normal database column unless the design explicitly requires it.

## Step 1: create the Google Gemini credential

1. Open [Google AI Studio](https://aistudio.google.com/).
2. Sign in with the Google account that will own Samjho AI.
3. Open the API key page and create a key in a Google Cloud project.
4. Keep the key private. Do not paste it into GitHub, `README.md`, `.env.example`, frontend code, screenshots, or chat.
5. If Google requires billing or quota setup for the selected model, complete that in the Google project.

The current code reads the key from this server-only variable:

```env
GEMINI_API_KEY=your-secret-value
```

The model is selected separately:

```env
SAMJHO_LLM_MODEL=gemini-4-hydrogen
```

`gemini-4-hydrogen` is the accuracy-first starting choice in the current Google model catalog. If the account does not have access to it, use an available multimodal Gemini model such as `gemini-3.8-flash` or `gemini-3.5-flash-lite`.

## Step 2: configure recorded voice questions

The browser records a short voice note. The server then sends it to a speech-to-text provider. The most predictable Vercel setup is an OpenAI-compatible transcription endpoint.

With OpenAI, use:

```env
TRANSCRIPTION_API_URL=https://api.openai.com/v1
TRANSCRIPTION_API_KEY=your-secret-value
TRANSCRIPTION_MODEL=whisper-1
```

Create the speech key in the provider dashboard. Add it only to Vercel. The Gemini key handles document understanding and question answering. It is not automatically an OpenAI Whisper key.

The app also attempts direct Gemini transcription when `GEMINI_API_KEY` exists and no transcription provider variables are present. A dedicated transcription provider is still recommended because browser-recorded audio formats vary by browser.

## Step 3: import the GitHub repository into Vercel

1. Open [Vercel](https://vercel.com/) and sign in with the GitHub account that owns `Bilal-code-ai/Project.ai`.
2. Select **Add New** and then **Project**.
3. Find `Bilal-code-ai/Project.ai` and select **Import**.
4. Keep the framework as **Next.js**.
5. Keep the project root as `/`.
6. Keep the default build command. The repository already provides `npm run build`.
7. Use a current Node.js version supported by Vercel, preferably Node 20 or the version selected by your Vercel team.
8. Do not add secrets during the GitHub upload step.
9. Before clicking deploy, open **Environment Variables**.

## Step 4: add Vercel environment variables

Add these variables in **Project Settings → Environment Variables**. Select **Production**, **Preview**, and **Development** when you want all environments to use the same provider setup.

```env
GEMINI_API_KEY=the-key-from-google-ai-studio
SAMJHO_LLM_MODEL=gemini-4-hydrogen
TRANSCRIPTION_API_URL=https://api.openai.com/v1
TRANSCRIPTION_API_KEY=the-speech-provider-key
TRANSCRIPTION_MODEL=whisper-1
NEXT_PUBLIC_APP_URL=https://your-domain.example
```

Use the exact variable names. `GEMINI_API_KEY` must not be renamed to `NEXT_PUBLIC_GEMINI_API_KEY`, because any variable beginning with `NEXT_PUBLIC_` can be sent to the browser.

Do not add these managed-runtime variables to Vercel unless you specifically have a compatible endpoint and key:

```env
BUILT_IN_FORGE_API_URL=
BUILT_IN_FORGE_API_KEY=
MANUS_API_URL=
MANUS_API_KEY=
```

After saving the variables, click **Deploy**. If you add or change a variable later, redeploy the affected environment. Vercel does not retroactively update an already-built deployment.

## Step 5: verify the first deployment

Open the deployment URL and test the health endpoint:

```text
https://your-project.vercel.app/api/health
```

A correctly configured core AI deployment should return JSON similar to this:

```json
{
  "ok": true,
  "service": "samjho-ai",
  "checks": {
    "ai": "configured",
    "transcription": "configured",
    "database": "not-configured"
  }
}
```

The database status can remain `not-configured` while the app is stateless. It does not mean the Gemini setup failed.

Then test the site with a redacted sample document:

1. Upload a clear bill or form image.
2. Confirm that readable text appears.
3. Confirm that the selected language is used without mixing Urdu, Roman Urdu, and English in one answer.
4. Select Urdu and confirm that the interface uses Urdu script and right-to-left layout.
5. Tap the voice playback button. Browser speech playback requires a user tap.
6. Ask a typed question about the document.
7. Record a short voice question and confirm that the transcription appears before the answer.
8. Verify that a missing or unreadable value is marked for confirmation instead of being invented.

Do not use real CNIC numbers, account numbers, complete addresses, or unredacted financial documents during early testing.

## Step 6: create the Neon database

Create the database only after deciding what data Samjho AI will keep. The current code does not call `DATABASE_URL`, so adding Neon by itself will not create saved history.

When you are ready to add persistence:

1. Open [Neon](https://neon.tech/) and create a project.
2. Choose a region close to your expected users.
3. Copy the pooled connection string for Vercel runtime queries.
4. Keep the direct connection string for migrations if Prisma requires it.
5. Add the values to Vercel as encrypted environment variables.

The future Prisma setup will normally use variables like these:

```env
DATABASE_URL=pooled-neon-connection-string
DIRECT_URL=direct-neon-connection-string
```

The database implementation should add, at minimum:

- A user or anonymous-session identity decision.
- A document record containing safe metadata and retention timestamps.
- An analysis record containing the structured result.
- A question record containing the question and answer if conversation history is enabled.
- Server-side deletion and expiration behavior.
- Access control so one user cannot read another user's document.
- A migration process that runs before the Vercel deployment uses the new tables.

Uploaded files should use private object storage with signed access or should be deleted after analysis. A PostgreSQL connection string alone does not provide private file storage.

## Step 7: connect a custom domain

The exact DNS records depend on the domain registrar. The Vercel side is:

1. Open the Vercel project.
2. Open **Settings → Domains**.
3. Enter the domain, such as `samjhoai.com`.
4. Vercel will display the records required for that domain.
5. Open the registrar where the domain was purchased.
6. Add the displayed DNS records exactly.
7. Remove conflicting old records for the same hostname.
8. Wait for DNS propagation.
9. Return to Vercel and wait for domain verification and HTTPS certificate issuance.
10. Update `NEXT_PUBLIC_APP_URL` to the final HTTPS domain and redeploy.

For an apex domain, Vercel commonly displays an A record. For `www`, Vercel commonly displays a CNAME. Use the exact values shown inside the Vercel project instead of copying a generic record from another website.

## Step 8: protect the production deployment

- Keep the GitHub repository private if the source should not be public.
- Rotate any key that was ever committed or shown publicly.
- Use separate Preview and Production keys when possible.
- Limit API keys to the required APIs and allowed projects.
- Add rate limiting before sharing the site widely.
- Add file-type validation and size limits on every upload route.
- Do not log uploaded document contents or API keys.
- Add a privacy notice and a deletion policy before collecting real user documents.
- Add authentication before storing a user's document history.

## What is complete and what is still required

The live document workflow is prepared in code. The remaining external setup is the Gemini credential, a transcription credential, Vercel environment variables, and the deployment itself.

The website is not yet a full account-based document platform. Accounts, permanent history, private file storage, database migrations, retention controls, and production rate limiting still require implementation. Neon can be attached after those persistence requirements are selected; it should not be described as complete storage merely because a connection string is present.

## Official references

- [Gemini API documentation](https://ai.google.dev/gemini-api/docs)
- [Gemini model catalog](https://ai.google.dev/gemini-api/docs/models)
- [Gemini structured outputs](https://ai.google.dev/gemini-api/docs/structured-output)
- [Gemini audio transcription](https://ai.google.dev/gemini-api/docs/transcribe)
- [Vercel environment variables](https://vercel.com/docs/environment-variables)
- [Vercel custom domains](https://vercel.com/docs/domains/working-with-domains)
- [Neon documentation](https://neon.tech/docs)
