# Samjho AI — Complete Product Development Report

**Project name:** Samjho AI
**Tagline:** Bills aur forms, asaan zubaan mein.
**Product type:** Mobile-first AI document understanding assistant
**Market:** Pakistan
**Current version:** v0.3 language-consistent voice-flow MVP
**Report date:** 9 December 2026
**Primary stack:** Node.js, Next.js, React, TypeScript, CSS
**Planned services:** Gemini API, Neon PostgreSQL, Vercel, GitHub

---

## 1. Purpose of this report

This document explains the complete Samjho AI concept, the user problem, product scope, design decisions, technical implementation, AI strategy, safety model, current development status, deployment plan, and future roadmap.

It is written so that:

- A person can understand the product without seeing the source code.
- A developer can continue the implementation without guessing the product requirements.
- Another AI system can understand the project context, what has already been made, what is only planned, and what must not be changed without approval.
- A project reviewer can distinguish the working demo from production-ready features.

The most important status distinction is this:

> The current interface, live document-analysis adapter, PDF text extraction, Urdu/Roman Urdu voice-note transcription endpoint, selected-language text explanations, browser voice playback, and document-specific question flow are implemented. Permanent database storage, user accounts, private object storage, WhatsApp integration, and production deployment are not yet complete.

---

## 2. Product summary

Samjho AI is a Pakistani document assistant that helps people understand confusing bills, government forms, and official documents in **Urdu, Roman Urdu, or simple English**.

A user uploads an image or PDF. Samjho AI is designed to:

1. Identify the document type.
2. Read important text and values.
3. Explain the document in the user’s chosen language.
4. Highlight unclear or uncertain information.
5. Create a short checklist of next actions.
6. Show official-source guidance and a last-checked date.
7. Ask the user to confirm important extracted values.
8. Display the text Samjho could read from the document.
9. Play the same explanation aloud in the selected language.
10. Let the user type or record a specific question about the document.
11. Transcribe the voice note and answer it using the document context.
12. Let the user delete the document.

The product is intentionally a guidance and explanation tool. It is not an official government service, legal advisor, doctor, payment processor, bank, or automatic form-submission agent.

### Product promise

> Send us a confusing bill or form. We explain what we can read, show what is uncertain, and tell you what to do next.

### Product personality

Samjho AI should feel:

- Calm rather than technical.
- Practical rather than impressive for its own sake.
- Respectful of Pakistani language and user context.
- Transparent about uncertainty.
- Helpful without pretending to have official authority.

---

## 3. The Pakistani problem

Many Pakistani users can operate a smartphone but still struggle with formal English, unfamiliar bill terminology, complicated fields, missing-document requirements, and separate government or utility channels.

People may currently depend on:

- A shopkeeper or bill-payment agent.
- A family member who understands English.
- A friend who has completed the same form.
- A repeated visit to a government or utility office.
- Guessing what a field or charge means.

This creates several everyday problems:

- A person may not understand why an electricity bill increased.
- A user may miss a bill due date.
- A form may be rejected because a field or supporting document is missing.
- A user may not know which office or official website to use.
- A person may give sensitive documents to an untrusted agent.
- Important information may be written in formal English even when the user prefers Urdu or Roman Urdu.

Pakistan is a particularly suitable market for a mobile-first solution. Mobile and smartphone access is much broader than computer ownership, so the product should work through simple web screens, phone-friendly uploads, short explanations, and eventually WhatsApp or voice support.

Relevant background sources include:

- [Pakistan Bureau of Statistics HIES/PSLM 2024–25](https://www.pbs.gov.pk/wp-content/uploads/2020/07/PSLM_Report_2024-25-Social-2.pdf)
- [World Bank — Digitalizing Citizen Services in Pakistan](https://documents1.worldbank.org/curated/en/099070226091037670/pdf/P509176-87771741-865b-43ac-a03f-3121dd98983b.pdf)
- [State Bank of Pakistan — Annual Payment Systems Review FY2025](https://www.sbp.org.pk/assets/document/publications/Annual-Payment-Systems-Review-FY25.pdf)

These sources provide market context. They do not prove that every user will pay for Samjho AI. User interviews and a real pilot are still required.

---

## 4. Target users

### Primary users

The first users are smartphone users in Pakistan who regularly receive utility bills or need help with forms. The initial pilot should focus on one city or province rather than the entire country.

Potential first users include:

- Adults who receive electricity or gas bills.
- Parents handling school or fee documents.
- Students completing admission or scholarship forms.
- Older people who need family-independent explanations.
- Small-business owners handling bills and official documents.
- People who prefer Urdu or Roman Urdu over formal English.

### Secondary users

Later, Samjho AI may serve:

- NGOs and citizen-help desks.
- Utility customer-support teams.
- Banks and wallet providers.
- Schools and universities.
- Community organizations.
- Legal-aid and documentation centers.
- Service centers that help people prepare applications.

### Initial geographic strategy

Start with one operationally manageable location, such as Lahore, Rawalpindi/Islamabad, Karachi, or another city where the founder can interview users and verify official sources. Requirements differ by province, department, city, and utility provider. Samjho AI must not assume that one national workflow is correct everywhere.

---

## 5. First MVP scope

The first MVP should not attempt to understand every Pakistani document. It should focus on three bounded workflows:

### Workflow A: Electricity and gas bill explanation

The user uploads a bill. The system is designed to show:

- Amount payable.
- Due date.
- Current usage or units.
- Previous usage, when available.
- Reference or consumer number, with privacy protection.
- Common charges and adjustments.
- Official payment guidance.
- A short complaint-preparation checklist when the bill looks unexpected.

### Workflow B: One government form

Choose one form from one province or city, such as a domicile application, driving licence application, citizen complaint form, or character certificate. The system should provide:

- Field explanations.
- Required-document guidance.
- Missing-field warnings.
- Submission-office or official-portal guidance.
- A reminder to verify current requirements.

### Workflow C: General document explanation

For unsupported documents, Samjho AI can provide a limited explanation and clearly state when it cannot verify the requirement. The general workflow must not silently invent legal, financial, or government facts.

---

## 6. Current product experience

The current interface is a responsive dashboard with a desktop sidebar and mobile-friendly layout.

### Main screen

The user sees:

- Samjho AI brand mark and navigation.
- A greeting and product explanation.
- A language selector for Roman Urdu, Urdu, and English.
- A drag-and-drop upload area.
- An upload button for image or PDF files.
- Privacy and supported-file notices.
- Recent-document cards.
- A privacy explanation panel.
- A document result panel after processing.

### Upload flow

1. The user chooses a file or drops it into the upload area.
2. The frontend accepts images and PDFs.
3. The file is sent to `POST /api/analyze`.
4. The API validates that a file exists.
5. The API rejects files over 10 MB.
6. The API rejects unsupported file types.
7. The managed multimodal model returns structured document content when available.
8. The frontend shows one selected explanation language at a time.
9. The user can play that explanation aloud with the browser voice control.
10. The user can delete the current session result.

### Result flow

The result panel contains:

- Document type.
- Document title.
- Read-confidence percentage.
- Plain-language explanation.
- Important extracted details.
- Review labels for uncertain values.
- Numbered next-step checklist.
- Official-source guidance message.
- Privacy message.
- Delete-document action.

The interface deliberately uses a confirmation-oriented design. The user is told to compare extracted values with the original document before acting.

---

## 7. Current implementation status

### Implemented now

- Next.js application structure.
- Node.js-based development setup.
- React client interface.
- TypeScript source files.
- Responsive CSS design.
- Samjho AI branding and visual system.
- Upload input for images and PDFs.
- Drag-and-drop interaction.
- Language selector with Roman Urdu, Urdu, and English options.
- Live document-analysis API route with managed multimodal AI and a safe fallback mode.
- PDF text extraction with `pdf-parse`.
- Voice-note transcription API using the managed Whisper-compatible speech endpoint.
- Document-specific question API using the document text and current explanation.
- Browser speech playback for explanations and answers in Urdu-capable voice mode.
- Selected-language enforcement for explanation text and question answers: Urdu, Roman Urdu, or English is shown as one language at a time.
- Urdu-script localization for the main upload, result, voice, and question controls, with right-to-left layout.
- Explicit voice controls for the explanation and document-question answer.
- File-size and file-type validation.
- Electricity-bill demo response.
- Government-form demo response.
- Extracted-value cards.
- Checklist cards.
- Privacy and source-guidance panels.
- Delete current session result action.
- `idea.md` product concept file.
- `design.md` visual design file.
- `README.md` setup file.
- `.env.example` environment template.
- `public/manus-routes.json` route manifest.
- TypeScript, CSS, and JSON diagnostic registration.

### Live and fallback behavior

When the managed AI runtime is available, image uploads are sent to the configured multimodal model and the API requests structured document analysis. Text-based PDFs are parsed on the server and passed as context to the model. The result includes readable text, a summary, extracted fields, review labels, a checklist, and source guidance.

When the managed AI runtime is unavailable, the route returns a clearly marked demo fallback. The interface remains reviewable without a model credential, but it does not claim to have understood the actual document.

The browser uses `speechSynthesis` to read the currently displayed explanation aloud. Urdu uses an Urdu-Pakistan locale; Roman Urdu uses a Latin-script voice locale so the text is not misread as Urdu script; English uses an English-Pakistan locale when available. Voice-note questions are recorded with `MediaRecorder`, sent to the transcription endpoint, and then passed to the question endpoint together with the document context. The question endpoint receives the selected language and returns one-language answers.

### Not implemented yet

- Production-grade OCR for scanned PDFs and difficult handwritten documents.
- A downloadable server-generated audio file; the current MVP uses browser playback after the user taps the voice button.
- Neon database connection.
- Prisma schema and migrations.
- User authentication.
- Permanent document history.
- Private object storage.
- Admin source-management dashboard.
- Human-review queue.
- Official provider integrations and source management.
- Automatic official-form submission.
- WhatsApp Business integration.
- Production GitHub connection.
- Vercel production deployment.
- Production privacy/legal review.

---

## 8. Technical architecture

### Current architecture

```text
Browser
  |
  | Next.js React client
  v
Upload form and language selector
  |
  | POST /api/analyze with multipart FormData
  v
Next.js Node.js routes
  |
  +--> /api/analyze: validation, PDF parsing, multimodal AI adapter
  +--> /api/transcribe: Urdu/Roman Urdu voice-note transcription
  +--> /api/question: targeted answer using document context
  v
Result cards, readable text, explanation, voice playback, checklist, source guidance
```

### Planned production architecture

```text
Browser / mobile web / later WhatsApp
        |
        v
Next.js frontend
        |
        v
Node.js API route
        |
        +--> File validation and temporary private storage
        |
        +--> OCR / document image preparation
        |
        +--> Managed multimodal extraction
        |
        +--> JSON schema validation and safety rules
        |
        +--> Official-source retrieval layer
        |
        +--> Confidence and human-review decision
        |
        +--> Speech transcription for a document question
        |
        +--> Urdu text/audio answer
        |
        +--> Neon PostgreSQL via Prisma
        |
        v
User-confirmed explanation and checklist
```

### Technology choices

- **Node.js:** Server-side JavaScript runtime for the backend.
- **Next.js:** Frontend, routing, and server API routes in one application.
- **React:** Interactive upload, language selection, and result components.
- **TypeScript:** Safer data structures and easier future maintenance.
- **CSS:** Custom visual system with responsive behavior and no dependency on a design screenshot.
- **Managed multimodal LLM:** Current server-side provider for document understanding and targeted questions.
- **Managed speech transcription:** Current server-side provider for recorded voice questions.
- **Browser speech synthesis:** Current client-side audio playback for Urdu-capable explanations.
- **Neon PostgreSQL:** Planned persistent relational database.
- **Prisma:** Planned database access and schema management.
- **Vercel:** Planned production hosting and deployment.
- **GitHub:** Planned source-control repository and deployment connection.

---

## 9. AI strategy

### Do not train a new foundation model first

Samjho AI should not begin by training a custom language or vision model. Training a foundation model would require a large, permissioned dataset, significant compute, evaluation infrastructure, and expensive ongoing maintenance.

The better first approach is:

```text
Existing multimodal model
+ official Pakistani content
+ OCR/document processing
+ retrieval
+ rules and validation
+ user confirmation
+ human escalation
```

This is faster, cheaper, and safer for a first product.

### Planned model responsibilities

Gemini or another approved multimodal model can be used for:

- Reading visible document text.
- Understanding layouts and tables.
- Extracting fields into structured JSON.
- Explaining formal English in Urdu or Roman Urdu.
- Summarizing instructions.
- Drafting checklists.
- Identifying low-confidence or ambiguous fields.

### Responsibilities that must remain deterministic

Use rules, not free-form AI, for:

- File-type and file-size validation.
- Required-field checks where the requirement is known.
- Source jurisdiction and document version.
- Due-date formatting.
- Privacy redaction.
- Credential blocking.
- High-risk escalation.
- Whether the user has confirmed an extracted value.

### Retrieval-augmented generation

Official instructions should be stored in a versioned knowledge base. When the user asks about a government form, the backend should retrieve only relevant approved content and provide it to the model. Every answer should carry:

- Source department.
- Province or city.
- Official URL.
- Last-checked date.
- Content version.
- Uncertainty status.

The model must not be allowed to answer current fees, deadlines, or document requirements from memory alone.

### Structured AI output

The live AI adapter should require output similar to:

```json
{
  "documentType": "electricity_bill",
  "title": "Electricity bill",
  "confidence": 0.92,
  "summary": {
    "english": "...",
    "urdu": "...",
    "romanUrdu": "..."
  },
  "extracted": [
    {
      "label": "Amount payable",
      "value": "8450",
      "confidence": 0.98,
      "needsConfirmation": false
    }
  ],
  "checklist": ["..."],
  "sourceGuidance": {
    "url": "https://official-source.example",
    "jurisdiction": "Punjab",
    "lastChecked": "2026-12-08"
  },
  "warnings": []
}
```

The backend must validate this output before displaying it. If required fields are missing, the request should fall back to a safe error or human review.

---

## 10. Language strategy

The three initial interface modes are:

### Roman Urdu

Example:

> Aap ka total payable amount Rs. 8,450 hai. Due date 15 December hai.

Roman Urdu is useful for users who speak Urdu but are more comfortable typing with a Latin keyboard.

### Urdu script

Example:

> آپ کی قابلِ ادائیگی رقم 8,450 روپے ہے۔ آخری تاریخ 15 دسمبر ہے۔

### Simple English

Example:

> Your total payable amount is Rs. 8,450. The due date is 15 December.

The system should support spelling variation and code-switching. Users should not need perfect Roman Urdu spelling. Future language expansion can include Punjabi, Sindhi, and Pashto, but each language should be tested with native speakers before public release.

---

## 11. Design system

Samjho AI uses a calm civic-utility style rather than a generic chatbot style.

### Colors

- **Deep Teal `#176B5B`:** primary brand, buttons, links, trust.
- **Warm Yellow `#F4B942`:** attention, prompts, progress, confirmation.
- **Soft Off-White `#F7F9F8`:** main background.
- **Ink `#17221F`:** primary text.
- **Muted Sage `#64746F`:** secondary text.
- **Success `#2E9B68`:** safe/ready state.
- **Warning `#D98B24`:** review required.
- **Error `#C94C4C`:** validation or processing error.

### Typography

- Inter for English and Roman Urdu.
- Noto Nastaliq Urdu or Noto Sans Arabic for Urdu.
- Large, high-contrast headings.
- Short paragraphs and numbered checklists.
- Clear labels that do not rely only on color.

### Layout

- Desktop: left navigation rail plus two-column content.
- Mobile: compact top bar plus one-column content.
- Main panel: upload and document result.
- Secondary panel: language prompt, privacy promise, recent documents.
- Rounded cards, visible status pills, and generous touch targets.

### Accessibility requirements

- Minimum comfortable touch target of approximately 44px.
- Visible focus states.
- Keyboard access.
- High text contrast.
- Clear error messages.
- Reduced-motion support.
- Language labels written as text, not communicated only by color.

---

## 12. Privacy and safety model

Samjho AI may process sensitive information such as names, addresses, bills, CNIC references, account numbers, and official forms. Privacy is a core product requirement, not a later feature.

### Data-minimization rules

- Do not request OTPs, passwords, wallet PINs, ATM PINs, or full card numbers.
- Store only fields required for the requested explanation.
- Redact identity numbers when they are not necessary.
- Delete raw uploads after a short retention period by default.
- Give the user a visible delete action.
- Do not use uploaded documents to train a public model without explicit permission.
- Do not sell identifiable user or document data.

### AI safety rules

- Show extracted values for confirmation.
- Label all guidance as guidance.
- Never claim official approval or government endorsement.
- Never automatically submit a form in the first version.
- Never invent a fee, deadline, required document, or official link.
- Escalate ambiguous, unreadable, or high-risk documents.
- Preserve user-provided text separately from AI-generated interpretation.

### Operational security

- Keep API keys server-side.
- Store secrets in environment configuration, not source code.
- Never commit `.env.local`.
- Use private storage for document files.
- Restrict database access.
- Add request size limits and rate limits.
- Log errors without logging raw document contents.
- Review applicable Pakistani privacy, cybercrime, consumer-protection, and sector rules before launch.

---

## 13. Database plan

The database is planned but not yet connected in the current MVP.

A future Neon PostgreSQL schema should include tables similar to:

### `users`

- `id`
- `name` or anonymous profile label
- `preferred_language`
- `created_at`
- `deleted_at`

### `documents`

- `id`
- `user_id`
- `original_filename` with care not to expose personal data
- `mime_type`
- `document_type`
- `status`
- `storage_key`
- `created_at`
- `expires_at`
- `deleted_at`

### `analyses`

- `id`
- `document_id`
- `model_name`
- `model_version`
- `language`
- `confidence`
- `structured_result`
- `warnings`
- `created_at`

### `official_sources`

- `id`
- `title`
- `department`
- `jurisdiction`
- `url`
- `content_version`
- `last_checked_at`
- `active`

### `review_requests`

- `id`
- `analysis_id`
- `reason`
- `status`
- `reviewer_notes`
- `created_at`
- `resolved_at`

Raw documents should have an expiration time. Structured outputs should also be deleted when they are no longer needed unless the user explicitly chooses to retain them.

---

## 14. File and code map

```text
samjhoai/
├── app/
│   ├── api/
│   │   └── analyze/
│   │       └── route.ts        # Current upload validation and demo analysis API
│   ├── globals.css              # Full responsive design system
│   ├── layout.tsx               # Metadata and global CSS loading
│   └── page.tsx                 # Main dashboard and upload interaction
├── public/
│   └── manus-routes.json        # Managed preview route manifest
├── .env.example                 # Secret names without real values
├── .gitignore                   # Prevents secrets and build files from being committed
├── app.config.ts                # Project branding metadata
├── design.md                    # Visual design specification
├── idea.md                      # Product concept and scope
├── next-env.d.ts                # Next.js TypeScript declarations
├── package.json                 # Node.js dependencies and commands
├── PRODUCT_DEVELOPMENT_REPORT.md# This report
├── README.md                    # Quick setup instructions
└── tsconfig.json                # TypeScript configuration
```

### Important current API behavior

`app/api/analyze/route.ts`:

- Accepts multipart form data.
- Expects a `file` field.
- Reads a `language` field.
- Rejects missing files.
- Rejects files over 10 MB.
- Allows images and PDFs only.
- Returns a sample form result for form-like filenames.
- Returns a sample electricity-bill result otherwise.
- Uses no live Gemini key in the current implementation.

### Important current frontend behavior

`app/page.tsx`:

- Uses client-side React state.
- Sends the selected file to the API.
- Shows processing state.
- Displays language selection.
- Shows extracted details, checklist, source guidance, and delete action.
- Does not yet authenticate users or persist history.

---

## 15. Development and deployment plan

### Local development

```bash
npm install
npm run dev
```

The app is intended to run on:

```text
http://localhost:3000
```

### Gemini integration

The production adapter should:

1. Receive the uploaded file securely.
2. Prepare the file for the model.
3. Send a constrained multimodal prompt.
4. Request structured JSON.
5. Validate the JSON server-side.
6. Apply deterministic safety rules.
7. Return only approved fields to the browser.
8. Delete or expire the raw file according to policy.

Environment variable:

```env
GEMINI_API_KEY=
```

The key must be stored in development/production secret configuration. It must not be placed in frontend code, GitHub, screenshots, or chat messages.

### Neon integration

The planned database environment variable is:

```env
DATABASE_URL=
```

The database should be connected after the schema and retention policy are agreed. The MVP can remain stateless while the interface and AI quality are being validated.

### GitHub

The project should be committed to a private GitHub repository. The repository should include:

- Source code.
- Documentation.
- `.env.example` only.
- No secret values.
- No uploaded user documents.
- No raw personal test data.

### Vercel

The planned deployment flow is:

1. Connect the GitHub repository to Vercel.
2. Select the Next.js project.
3. Add production environment variables.
4. Deploy the main branch.
5. Test the production URL with non-sensitive sample files.
6. Configure a custom domain later if desired.

A deployment is not production-ready merely because the page loads. The live AI key, database, privacy controls, source management, rate limiting, and deletion behavior must be verified separately.

---

## 16. Validation plan

Before investing in full production development, conduct a manual pilot.

### User interviews

Interview at least 15–25 people across several user groups. Ask:

- Which bill or form confuses you most?
- Who helps you currently?
- What mistakes have you made?
- Which language would you choose?
- Would you upload a document to a trusted service?
- Would you pay for human verification?

### Manual concierge test

Before live automation, users can submit sample documents through a simple form or WhatsApp number. The founder can manually use the AI and return explanations. This tests the problem before the team spends heavily on infrastructure.

### MVP success metrics

- Correct amount extraction rate.
- Correct due-date extraction rate.
- User-reported understanding.
- Time saved compared with current behavior.
- Percentage of analyses requiring human review.
- Repeat usage within seven days.
- Percentage of users who would recommend the tool.
- Willingness to pay for a human review or premium workflow.
- Cost per processed document.
- Number of privacy or safety incidents.

The most important early question is:

> Can Samjho AI help a real Pakistani user complete a real document-related task with fewer mistakes and less time?

---

## 17. Roadmap

### Phase 0 — Completed foundation

- Project name selected: Samjho AI.
- Product idea documented.
- Visual design system documented.
- Node.js/Next.js project initialized.
- Responsive dashboard implemented.
- Upload, readable-text, explanation, and checklist flow implemented.
- Live multimodal document-analysis adapter implemented with demo fallback.
- PDF text extraction implemented for text-based PDFs.
- Urdu/Roman Urdu voice-note transcription endpoint implemented.
- Document-specific question endpoint implemented.
- Browser Urdu-capable audio playback implemented.
- Selected-language explanation and answer output implemented.
- Explicit voice explanation and voice-answer controls implemented.
- Clean production build and HTTP smoke verification completed after the language update.
- Basic project documentation created.

### Phase 1 — Reliable pilot

- Add production OCR for scanned PDFs and poor-quality images.
- Improve live structured extraction and confidence validation.
- Test with redacted bills and forms.
- Add stronger validation and error handling.
- Select one utility provider and one form workflow.
- Conduct 20–50 user pilot.
- Share a deployed test URL with a small group of friends and collect language, accuracy, and voice-playback feedback.

### Phase 2 — Private persistence

- Add Neon and Prisma.
- Add user/session records.
- Add private temporary file storage.
- Add deletion and expiration jobs.
- Add official source management.
- Add analysis history with user control.

### Phase 3 — Human review and language quality

- Add reviewer queue.
- Add feedback and correction controls.
- Improve Roman Urdu normalization.
- Test Urdu typography and native-speaker quality.
- Improve Urdu voice transcription with native-speaker testing.
- Add server-side TTS when a consistent downloadable Urdu voice is required.

### Phase 4 — Distribution

- Add WhatsApp Business integration using approved APIs.
- Add NGO and service-center pilots.
- Add institutional dashboard.
- Add support for additional utilities and provinces.
- Explore paid human review and subscriptions.

### Phase 5 — Production maturity

- Security review.
- Privacy and legal review.
- Monitoring and incident response.
- Rate limiting and abuse prevention.
- Official-source freshness checks.
- Public launch only after safety and accuracy targets are met.

---

## 18. Open decisions

The following decisions still need to be made during implementation:

1. Which Pakistani city or province is the first pilot location?
2. Which utility provider is the first supported provider?
3. Which single government form is the first supported form?
4. Should the first live interface be web-only or web plus WhatsApp?
5. What document-retention period is acceptable?
6. Will a human reviewer be available during the pilot?
7. Which Gemini model is currently available and suitable in the configured account?
8. Which official-source owner will verify content updates?
9. What is the first paid feature: human review, institution subscription, or white-label support?
10. What did the project note `21134.455` represent, if it is still relevant?

These decisions should be recorded in the project documentation rather than silently assumed.

---

## 19. Non-goals

Samjho AI should not initially become:

- A general-purpose chatbot.
- A replacement for government offices.
- A legal-advice service.
- A medical-diagnosis service.
- A payment or banking service.
- An automated form-submission agent.
- A document-selling or advertising-data business.
- A nationwide service before province-specific workflows are verified.
- A custom foundation-model research project.

Keeping these non-goals protects the project from scope expansion and safety problems.

---

## 20. Final product definition

Samjho AI is a mobile-first Pakistani AI document assistant. A user uploads a bill or form and chooses Urdu, Roman Urdu, or English. The product explains the document, extracts important values, marks uncertainty, provides a practical checklist, links to official guidance, and lets the user delete the document.

The product succeeds when a real user can understand a previously confusing document and take the correct next step without depending on an agent, guessing, or making an avoidable mistake.

The recommended implementation order is:

1. Validate one high-frequency document problem.
2. Connect live multimodal AI behind a safe structured-output API.
3. Verify answers with official sources and human review.
4. Add privacy-preserving persistence only after the workflow is useful.
5. Expand language, providers, forms, and distribution gradually.

**Samjho AI should be built as a trustworthy explanation layer—not as an AI that pretends to be the government.**
