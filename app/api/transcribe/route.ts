import { NextResponse } from "next/server";
import { callGemini, hasDirectGeminiCredentials, type GeminiInput } from "../../lib/gemini";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const audio = formData.get("audio");
    if (!(audio instanceof File)) return NextResponse.json({ error: "Please record a voice note." }, { status: 400 });
    if (audio.size > 25 * 1024 * 1024) return NextResponse.json({ error: "Voice note is too large. Keep it under 25 MB." }, { status: 413 });

    const transcriptionBase = process.env.TRANSCRIPTION_API_URL || process.env.MANUS_API_URL;
    const transcriptionKey = process.env.TRANSCRIPTION_API_KEY || process.env.MANUS_API_KEY;
    if (transcriptionBase && transcriptionKey) {
      const upstream = new FormData();
      upstream.append("file", audio, audio.name || "voice-note.webm");
      upstream.append("model", process.env.TRANSCRIPTION_MODEL || "whisper-1");
      upstream.append("prompt", "Transcribe the user's Urdu, Roman Urdu, or English voice note about a bill or official document. Preserve numbers, dates, names, and document terms.");
      const endpoint = process.env.TRANSCRIPTION_API_URL ? `${transcriptionBase.replace(/\/$/, "")}/audio/transcriptions` : `${transcriptionBase.replace(/\/$/, "")}/v1/audio/transcriptions`;
      const response = await fetch(endpoint, { method: "POST", headers: { Authorization: `Bearer ${transcriptionKey}` }, body: upstream });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) return NextResponse.json({ error: payload.error?.message || "Transcription failed." }, { status: response.status });
      return NextResponse.json({ text: payload.text || "", mode: "live", model: process.env.TRANSCRIPTION_MODEL || "whisper-1" });
    }

    if (hasDirectGeminiCredentials()) {
      const encoded = Buffer.from(await audio.arrayBuffer()).toString("base64");
      const input: GeminiInput[] = [
        { type: "text", text: "Transcribe this voice note exactly. Detect Urdu, Roman Urdu, or English automatically. Preserve numbers, dates, names, and document terms. Return only the transcription text." },
        { type: "audio", data: encoded, mime_type: audio.type || "audio/webm" },
      ];
      const text = await callGemini({ model: process.env.SAMJHO_TRANSCRIBE_MODEL || "gemini-3.5-transcribe", input, maxOutputTokens: 1200 });
      return NextResponse.json({ text, mode: "live", model: process.env.SAMJHO_TRANSCRIBE_MODEL || "gemini-3.5-transcribe" });
    }

    return NextResponse.json({ error: "Voice transcription is not configured. Add TRANSCRIPTION_API_KEY and TRANSCRIPTION_API_URL, or add GEMINI_API_KEY for direct Gemini transcription." }, { status: 503 });
  } catch {
    return NextResponse.json({ error: "We could not transcribe this voice note." }, { status: 500 });
  }
}
