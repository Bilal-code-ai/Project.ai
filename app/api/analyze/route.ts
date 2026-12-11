import { NextResponse } from "next/server";
import pdfParse from "pdf-parse";
import { callGemini, hasDirectGeminiCredentials, type GeminiInput } from "../../lib/gemini";

export const runtime = "nodejs";

const MODEL = process.env.SAMJHO_LLM_MODEL || "gemini-3.8-flash";

type Language = "romanUrdu" | "urdu" | "english";

function cleanJson(value: string) {
  const withoutFence = value.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/i, "").trim();
  const start = withoutFence.indexOf("{");
  const end = withoutFence.lastIndexOf("}");
  if (start < 0 || end < start) throw new Error("The AI returned an invalid document result.");
  return JSON.parse(withoutFence.slice(start, end + 1));
}

const documentSchema = {
  type: "object",
  properties: {
    documentType: { type: "string" },
    title: { type: "string" },
    documentText: { type: "string" },
    summary: {
      type: "object",
      properties: {
        urdu: { type: "string" },
        romanUrdu: { type: "string" },
        english: { type: "string" },
      },
      required: ["urdu", "romanUrdu", "english"],
    },
    extracted: {
      type: "array",
      items: {
        type: "object",
        properties: {
          label: { type: "string" },
          value: { type: "string" },
          status: { type: "string", enum: ["ready", "review", "private"] },
        },
        required: ["label", "value", "status"],
      },
    },
    checklist: { type: "array", items: { type: "string" } },
    uncertainFields: { type: "array", items: { type: "string" } },
    sourceGuidance: { type: "string" },
  },
  required: ["documentType", "title", "documentText", "summary", "extracted", "checklist", "uncertainFields", "sourceGuidance"],
};

function selectedLanguageInstruction(language: Language) {
  return language === "urdu" ? "simple Urdu script only; do not use English words except unavoidable proper names, numbers, or abbreviations copied from the document" : language === "romanUrdu" ? "simple Roman Urdu only, written with Latin letters; do not use Urdu script and do not mix in English sentences" : "simple English only";
}

async function callManagedModel(content: Array<Record<string, unknown>>) {
  const base = process.env.BUILT_IN_FORGE_API_URL;
  const key = process.env.BUILT_IN_FORGE_API_KEY;
  if (!base || !key) throw new Error("Live AI is not configured. Add GEMINI_API_KEY in Vercel Environment Variables.");

  const response = await fetch(`${base.replace(/\/$/, "")}/v1/chat/completions`, {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ model: MODEL, max_tokens: 3000, messages: [{ role: "system", content: "Return valid JSON only." }, { role: "user", content }] }),
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok || payload.error) throw new Error(payload.error?.message || "The document AI service is unavailable.");
  const text = payload.choices?.[0]?.message?.content;
  if (typeof text !== "string") throw new Error("The document AI returned no answer.");
  return text;
}

async function callDocumentModel(file: File, extractedText: string, language: Language) {
  const languageInstruction = selectedLanguageInstruction(language);
  const prompt = `You are Samjho AI, a Pakistani document assistant. Analyze the user's document and return JSON only. The selected explanation language for the title, document type, labels, values, summary, checklist, uncertainty, and source guidance is ${languageInstruction}. Keep documentText as the original readable document text, because it is shown as source text and may contain the document's original language. Extract only facts visible in the document. If a field is unreadable, use the equivalent of "Needs confirmation" in the selected language and add it to uncertainFields. Never invent a fee, deadline, legal decision, payment instruction, or required document. The answer is guidance, not an official decision.

Return this exact shape:
{"documentType":"string","title":"string","documentText":"plain text visible or reconstructed from the document","summary":{"urdu":"string","romanUrdu":"string","english":"string"},"extracted":[{"label":"string","value":"string","status":"ready|review|private"}],"checklist":["string"],"uncertainFields":["string"],"sourceGuidance":"string"}

Write the same explanation in all three summary fields: Urdu script in urdu, Latin-letter Roman Urdu in romanUrdu, and simple English in english. The frontend will display only the user's selected summary, so do not combine languages inside any one summary field. Also write title, documentType, extracted labels and values, checklist, uncertainty, and sourceGuidance in the selected language. For the selected language, use one language consistently throughout; do not add English headings or translations.

Text extracted before the model saw the document (it may be empty):
${extractedText.slice(0, 30000)}`;

  if (hasDirectGeminiCredentials()) {
    const input: GeminiInput[] = [{ type: "text", text: prompt }];
    if (file.type.startsWith("image/") || (file.type === "application/pdf" && !extractedText)) {
      const encoded = Buffer.from(await file.arrayBuffer()).toString("base64");
      if (file.type.startsWith("image/")) input.push({ type: "image", data: encoded, mime_type: file.type });
      if (file.type === "application/pdf") input.push({ type: "document", data: encoded, mime_type: "application/pdf" });
    }
    const text = await callGemini({
      model: MODEL,
      input,
      systemInstruction: "Return only the requested JSON object. Do not add Markdown or commentary.",
      responseFormat: { type: "text", mime_type: "application/json", schema: documentSchema },
      maxOutputTokens: 2200,
    });
    return { ...cleanJson(text), mode: "live", model: MODEL };
  }

  const content: Array<Record<string, unknown>> = [{ type: "text", text: prompt }];
  if (file.type.startsWith("image/")) {
    const base64 = Buffer.from(await file.arrayBuffer()).toString("base64");
    content.push({ type: "image_url", image_url: { url: `data:${file.type};base64,${base64}`, detail: "high" } });
  }
  const text = await callManagedModel(content);
  return { ...cleanJson(text), mode: "live", model: MODEL };
}

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file");
    const language = String(formData.get("language") || "romanUrdu");
    if (!(file instanceof File)) return NextResponse.json({ error: "Please upload a document." }, { status: 400 });
    if (file.size > 10 * 1024 * 1024) return NextResponse.json({ error: "Please upload a file smaller than 10 MB." }, { status: 413 });
    if (file.type !== "application/pdf" && !file.type.startsWith("image/")) return NextResponse.json({ error: "Images and PDFs are supported." }, { status: 415 });

    let extractedText = "";
    if (file.type === "application/pdf") {
      try {
        const parsed = await pdfParse(Buffer.from(await file.arrayBuffer()));
        extractedText = parsed.text.trim();
      } catch {
        extractedText = "";
      }
    }

    const selectedLanguage: Language = language === "urdu" || language === "english" || language === "romanUrdu" ? language : "romanUrdu";
    const response = await callDocumentModel(file, extractedText, selectedLanguage);
    return NextResponse.json({ ...response, originalFileName: file.name, hasExtractedText: Boolean(response.documentText) });
  } catch (error) {
    const message = error instanceof Error ? error.message : "We could not read this document.";
    console.error("[samjho-analyze]", message);
    const status = message.includes("not configured") ? 503 : 500;
    return NextResponse.json({ error: message }, { status });
  }
}
