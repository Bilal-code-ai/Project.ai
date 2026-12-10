import { NextResponse } from "next/server";
import { callGemini, hasDirectGeminiCredentials } from "../../lib/gemini";

export const runtime = "nodejs";
const MODEL = process.env.SAMJHO_LLM_MODEL || "gemini-4-hydrogen";
type Language = "romanUrdu" | "urdu" | "english";

function languageInstruction(language: Language) {
  return language === "urdu" ? "simple Urdu script only" : language === "romanUrdu" ? "simple Roman Urdu only, written with Latin letters" : "simple English only";
}

async function callManagedQuestion(prompt: string, language: Language) {
  const base = process.env.BUILT_IN_FORGE_API_URL;
  const key = process.env.BUILT_IN_FORGE_API_KEY;
  if (!base || !key) throw new Error("Live AI is not configured. Add GEMINI_API_KEY in Vercel Environment Variables.");

  const response = await fetch(`${base.replace(/\/$/, "")}/v1/chat/completions`, {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ model: MODEL, max_tokens: 1200, messages: [{ role: "system", content: `Answer only in ${languageInstruction(language)}.` }, { role: "user", content: prompt }] }),
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok || payload.error) throw new Error(payload.error?.message || "The question service is unavailable.");
  const answer = payload.choices?.[0]?.message?.content;
  if (typeof answer !== "string") throw new Error("The AI returned no answer.");
  return answer;
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const question = String(body.question || "").trim();
    const documentText = String(body.documentText || "").trim();
    const summary = String(body.summary || "").trim();
    const language: Language = body.language === "urdu" || body.language === "english" || body.language === "romanUrdu" ? body.language : "romanUrdu";
    if (!question) return NextResponse.json({ error: "Please ask a question about the document." }, { status: 400 });

    const instruction = languageInstruction(language);
    const prompt = `You are Samjho AI. Answer the user's specific question about the uploaded Pakistani document in ${instruction}. Use only the document context below. Return one direct answer in one language. Do not mix Urdu, Roman Urdu, and English. If the context does not contain the answer, say that clearly in the selected language and tell the user what to verify. Never invent a fee, deadline, legal decision, or payment instruction. Do not ask for OTPs, passwords, PINs, or full card details.

User question:
${question}

Document text:
${documentText.slice(0, 30000)}

Existing summary:
${summary.slice(0, 6000)}`;

    const answer = hasDirectGeminiCredentials()
      ? await callGemini({ model: MODEL, input: prompt, systemInstruction: `Answer only in ${instruction}.`, maxOutputTokens: 1200 })
      : await callManagedQuestion(prompt, language);

    return NextResponse.json({ answer, mode: "live", model: MODEL });
  } catch (error) {
    const message = error instanceof Error ? error.message : "We could not answer that question.";
    const status = message.includes("not configured") ? 503 : 500;
    return NextResponse.json({ error: message }, { status });
  }
}
