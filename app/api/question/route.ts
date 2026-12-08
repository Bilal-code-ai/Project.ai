import { NextResponse } from "next/server";

export const runtime = "nodejs";
const MODEL = process.env.SAMJHO_LLM_MODEL || "gemini-3.8-flash";
type Language = "romanUrdu" | "urdu" | "english";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const question = String(body.question || "").trim();
    const documentText = String(body.documentText || "").trim();
    const summary = String(body.summary || "").trim();
    const language: Language = body.language === "urdu" || body.language === "english" || body.language === "romanUrdu" ? body.language : "romanUrdu";
    if (!question) return NextResponse.json({ error: "Please ask a question about the document." }, { status: 400 });

    const base = process.env.BUILT_IN_FORGE_API_URL;
    const key = process.env.BUILT_IN_FORGE_API_KEY;
    if (!base || !key) return NextResponse.json({ answer: "Live AI is not connected yet. Your voice note was transcribed, but the document question cannot be answered until the AI runtime is available.", mode: "demo" });

    const languageInstruction = language === "urdu" ? "simple Urdu script only" : language === "romanUrdu" ? "simple Roman Urdu only, written with Latin letters" : "simple English only";
    const prompt = `You are Samjho AI. Answer the user's specific question about the uploaded Pakistani document in ${languageInstruction}. Use only the document context below. Return one direct answer in one language. Do not mix Urdu, Roman Urdu, and English. If the context does not contain the answer, say that clearly in the selected language and tell the user what to verify. Never invent a fee, deadline, legal decision, or payment instruction. Do not ask for OTPs, passwords, PINs, or full card details.\n\nUser question:\n${question}\n\nDocument text:\n${documentText.slice(0, 30000)}\n\nExisting summary:\n${summary.slice(0, 6000)}`;
    const response = await fetch(`${base.replace(/\/$/, "")}/v1/chat/completions`, { method: "POST", headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" }, body: JSON.stringify({ model: MODEL, max_tokens: 1200, messages: [{ role: "system", content: `Answer only in ${languageInstruction}.` }, { role: "user", content: prompt }] }) });
    const payload = await response.json();
    if (!response.ok || payload.error) throw new Error(payload.error?.message || "The question service is unavailable.");
    const answer = payload.choices?.[0]?.message?.content;
    if (typeof answer !== "string") throw new Error("The AI returned no answer.");
    return NextResponse.json({ answer, mode: "live", model: MODEL });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "We could not answer that question." }, { status: 500 });
  }
}
