import { NextResponse } from "next/server";

export function GET() {
  const aiConfigured = Boolean(process.env.GEMINI_API_KEY || (process.env.BUILT_IN_FORGE_API_URL && process.env.BUILT_IN_FORGE_API_KEY));
  const transcriptionConfigured = Boolean(
    (process.env.TRANSCRIPTION_API_URL && process.env.TRANSCRIPTION_API_KEY) ||
    (process.env.MANUS_API_URL && process.env.MANUS_API_KEY) ||
    process.env.GEMINI_API_KEY,
  );
  const databaseConfigured = Boolean(process.env.DATABASE_URL);

  return NextResponse.json({
    ok: aiConfigured,
    service: "samjho-ai",
    checks: {
      ai: aiConfigured ? "configured" : "missing",
      transcription: transcriptionConfigured ? "configured" : "missing",
      database: databaseConfigured ? "configured" : "not-configured",
    },
    note: databaseConfigured ? "Database credentials are present. Persistence still requires database-backed application code." : "The current workflow is stateless until persistence is implemented.",
  }, { status: aiConfigured ? 200 : 503 });
}
