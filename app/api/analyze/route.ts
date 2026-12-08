import { NextResponse } from "next/server";
import pdfParse from "pdf-parse";

export const runtime = "nodejs";

const MODEL = process.env.SAMJHO_LLM_MODEL || "gemini-3.8-flash";

function cleanJson(value: string) {
  const withoutFence = value.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/i, "").trim();
  const start = withoutFence.indexOf("{");
  const end = withoutFence.lastIndexOf("}");
  if (start < 0 || end < start) throw new Error("The AI returned an invalid document result.");
  return JSON.parse(withoutFence.slice(start, end + 1));
}

async function callDocumentModel(file: File, extractedText: string) {
  const base = process.env.BUILT_IN_FORGE_API_URL;
  const key = process.env.BUILT_IN_FORGE_API_KEY;
  if (!base || !key) return null;

  const prompt = `You are Samjho AI, a Pakistani document assistant. Analyze the user's document and return JSON only. Explain the document in simple Urdu script, Roman Urdu, and simple English. Extract only facts visible in the document. If a field is unreadable, use "Needs confirmation" and add it to uncertainFields. Never invent a fee, deadline, legal decision, payment instruction, or required document. The answer is guidance, not an official decision.

Return this exact shape:
{"documentType":"string","title":"string","documentText":"plain text visible or reconstructed from the document","summary":{"urdu":"string","romanUrdu":"string","english":"string"},"extracted":[{"label":"string","value":"string","status":"ready|review|private"}],"checklist":["string"],"uncertainFields":["string"],"sourceGuidance":"string"}

Text extracted before the model saw the document (it may be empty):\n${extractedText.slice(0, 30000)}`;
  const content: Array<Record<string, unknown>> = [{ type: "text", text: prompt }];
  if (file.type.startsWith("image/")) {
    const base64 = Buffer.from(await file.arrayBuffer()).toString("base64");
    content.push({ type: "image_url", image_url: { url: `data:${file.type};base64,${base64}`, detail: "high" } });
  }

  const response = await fetch(`${base.replace(/\/$/, "")}/v1/chat/completions`, {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ model: MODEL, max_tokens: 3000, messages: [{ role: "system", content: "Return valid JSON only." }, { role: "user", content }] }),
  });
  const payload = await response.json();
  if (!response.ok || payload.error) throw new Error(payload.error?.message || "The document AI service is unavailable.");
  const text = payload.choices?.[0]?.message?.content;
  if (typeof text !== "string") throw new Error("The document AI returned no answer.");
  return { ...cleanJson(text), mode: "live", model: MODEL };
}

function demoResponse(language: string, extractedText: string) {
  return {
    mode: "demo",
    model: "demo-fallback",
    documentType: "Uploaded document",
    title: "Document ready for review",
    confidence: 0.5,
    documentText: extractedText || "Live AI is not connected yet. Add the platform AI runtime to read this document.",
    summary: {
      romanUrdu: "Yeh demo result hai. Live AI connect honay ke baad Samjho aap ke document ka asal text parhay ga aur aap ki zubaan mein wazahat kare ga.",
      urdu: "یہ ڈیمو نتیجہ ہے۔ لائیو اے آئی منسلک ہونے کے بعد سمجھے آپ کی دستاویز کا اصل متن پڑھے گا اور آپ کی زبان میں وضاحت کرے گا۔",
      english: "This is a demo result. Once live AI is connected, Samjho will read the actual document and explain it in your chosen language.",
    }[language] || "This is a demo result.",
    extracted: [{ label: "Document text", value: extractedText ? "Extracted text available" : "Needs live AI", status: extractedText ? "ready" : "review" }],
    checklist: ["Compare the explanation with the original document.", "Ask a specific question using the voice-note button.", "Verify important information with the official department."],
    uncertainFields: ["Live document understanding is not connected in this environment."],
    sourceGuidance: "This is guidance only. Verify important information with the official source.",
  };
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

    const live = await callDocumentModel(file, extractedText);
    const response = live || demoResponse(language, extractedText);
    return NextResponse.json({ ...response, originalFileName: file.name, hasExtractedText: Boolean(response.documentText) });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "We could not read this document." }, { status: 500 });
  }
}
