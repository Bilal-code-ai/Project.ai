import { NextResponse } from "next/server";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const audio = formData.get("audio");
    if (!(audio instanceof File)) return NextResponse.json({ error: "Please record a voice note." }, { status: 400 });
    if (audio.size > 25 * 1024 * 1024) return NextResponse.json({ error: "Voice note is too large. Keep it under 25 MB." }, { status: 413 });

    const base = process.env.MANUS_API_URL;
    const key = process.env.MANUS_API_KEY;
    if (!base || !key) return NextResponse.json({ error: "Voice transcription is not connected in this environment." }, { status: 503 });

    const upstream = new FormData();
    upstream.append("file", audio, audio.name || "voice-note.webm");
    upstream.append("model", "whisper-1");
    upstream.append("prompt", "Transcribe the user's Urdu, Roman Urdu, or English voice note about a bill or official document. Preserve numbers, dates, names, and document terms.");
    const response = await fetch(`${base.replace(/\/$/, "")}/v1/audio/transcriptions`, { method: "POST", headers: { Authorization: `Bearer ${key}` }, body: upstream });
    const payload = await response.json();
    if (!response.ok) return NextResponse.json({ error: payload.error?.message || "Transcription failed." }, { status: response.status });
    return NextResponse.json({ text: payload.text || "" });
  } catch {
    return NextResponse.json({ error: "We could not transcribe this voice note." }, { status: 500 });
  }
}
