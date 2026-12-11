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

function findOutputText(value: unknown, seen = new Set<object>()): string | null {
  if (typeof value === "string" && value.trim()) return value;
  if (!value || typeof value !== "object") return null;
  if (seen.has(value)) return null;
  seen.add(value);

  if (Array.isArray(value)) {
    for (const item of value) {
      const text = findOutputText(item, seen);
      if (text) return text;
    }
    return null;
  }

  const record = value as Record<string, unknown>;
  for (const key of ["output_text", "text"]) {
    if (typeof record[key] === "string" && record[key].trim()) return record[key] as string;
  }

  // Interactions API responses expose the final answer as a model_output step.
  // Keep the priority explicit so metadata or echoed input is never selected first.
  for (const key of ["model_output", "output", "outputs", "response", "content", "parts", "steps", "result", "data", "json"]) {
    const text = findOutputText(record[key], seen);
    if (text) return text;
  }

  // Some structured-output responses return the JSON object directly instead of
  // serializing it into a text field.
  if (typeof record.documentType === "string" && record.summary && record.extracted) {
    return JSON.stringify(record);
  }
  return null;
}

export async function callGemini(options: GeminiCallOptions) {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new Error("GEMINI_API_KEY is not configured.");

  const parts = typeof options.input === "string"
    ? [{ text: options.input }]
    : options.input.map((item) => {
      if (item.type === "text") return { text: item.text };
      return { inlineData: { mimeType: item.mime_type, data: item.data } };
    });

  const response = await fetch(`${GEMINI_API_BASE_URL}/models/${options.model}:generateContent`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-goog-api-key": key,
    },
    body: JSON.stringify({
      contents: [{ role: "user", parts }],
      ...(options.systemInstruction ? { systemInstruction: { parts: [{ text: options.systemInstruction }] } } : {}),
      generationConfig: {
        maxOutputTokens: options.maxOutputTokens ?? 3000,
        ...(options.responseFormat ? {
          responseMimeType: options.responseFormat.mime_type,
          responseSchema: options.responseFormat.schema,
        } : {}),
      },
    }),
  });

  const payload = await response.json().catch(() => ({}));
  if (!response.ok || payload.error) {
    throw new Error(payload.error?.message || "The Gemini AI service is unavailable.");
  }

  const text = payload.candidates?.[0]?.content?.parts?.map((part: unknown) => findOutputText(part)).find((item: string | null): item is string => Boolean(item)) || findOutputText(payload);
  if (!text) {
    const fields = payload && typeof payload === "object" ? Object.keys(payload as Record<string, unknown>).slice(0, 12).join(", ") : "unknown";
    throw new Error(`Gemini returned no text response. Response fields: ${fields || "none"}.`);
  }
  return text;
}
