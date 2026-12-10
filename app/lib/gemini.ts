const GEMINI_API_BASE_URL = "https://generativelanguage.googleapis.com/v1beta";

type GeminiTextInput = { type: "text"; text: string };
type GeminiImageInput = { type: "image"; data: string; mime_type: string };
type GeminiDocumentInput = { type: "document"; data: string; mime_type: "application/pdf" };
type GeminiAudioInput = { type: "audio"; data: string; mime_type: string };
export type GeminiInput = GeminiTextInput | GeminiImageInput | GeminiDocumentInput | GeminiAudioInput;

type GeminiResponseFormat = {
  type: "text";
  mime_type: "application/json";
  schema: Record<string, unknown>;
};

type GeminiCallOptions = {
  model: string;
  input: GeminiInput[] | string;
  systemInstruction?: string;
  responseFormat?: GeminiResponseFormat;
  maxOutputTokens?: number;
};

export function hasDirectGeminiCredentials() {
  return Boolean(process.env.GEMINI_API_KEY);
}

function findOutputText(value: unknown): string | null {
  if (typeof value === "string") return value;
  if (!value || typeof value !== "object") return null;
  const record = value as Record<string, unknown>;
  if (typeof record.output_text === "string") return record.output_text;
  if (typeof record.text === "string") return record.text;
  if (Array.isArray(record.output)) {
    const text = record.output.map(findOutputText).find((item): item is string => Boolean(item));
    if (text) return text;
  }
  if (Array.isArray(record.content)) {
    const text = record.content.map(findOutputText).find((item): item is string => Boolean(item));
    if (text) return text;
  }
  if (Array.isArray(record.parts)) {
    const text = record.parts.map(findOutputText).find((item): item is string => Boolean(item));
    if (text) return text;
  }
  return null;
}

export async function callGemini(options: GeminiCallOptions) {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new Error("GEMINI_API_KEY is not configured.");

  const response = await fetch(`${GEMINI_API_BASE_URL}/interactions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-goog-api-key": key,
    },
    body: JSON.stringify({
      model: options.model,
      input: options.input,
      ...(options.systemInstruction ? { system_instruction: options.systemInstruction } : {}),
      ...(options.responseFormat ? { response_format: options.responseFormat } : {}),
      generation_config: {
        max_output_tokens: options.maxOutputTokens ?? 3000,
      },
    }),
  });

  const payload = await response.json().catch(() => ({}));
  if (!response.ok || payload.error) {
    throw new Error(payload.error?.message || "The Gemini AI service is unavailable.");
  }

  const text = findOutputText(payload);
  if (!text) throw new Error("Gemini returned no text response.");
  return text;
}
