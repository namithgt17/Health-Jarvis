export const NEMOTRON_VISION_MODEL = "nvidia/nemotron-3.5-super-vl:free";
export const NEMOTRON_TEXT_MODEL = "nvidia/nemotron-3.5-lightning:free";

export type OpenRouterContentPart =
  | { type: "text"; text: string }
  | { type: "image_url"; image_url: { url: string } }
  | { type: "file"; file: { filename: string; file_data: string } };

export async function callNemotronJson<T>(options: {
  model: string;
  content: string | OpenRouterContentPart[];
}): Promise<T> {
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) {
    throw new Error("OPENROUTER_API_KEY is not configured in .env.local.");
  }

  const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      "HTTP-Referer": "http://localhost:3000",
      "X-Title": "Health Jarvis",
    },
    body: JSON.stringify({
      model: options.model,
      messages: [{ role: "user", content: options.content }],
      response_format: { type: "json_object" },
    }),
  });

  const data = await res.json();
  if (!res.ok) {
    const msg = data?.error?.message || `OpenRouter error (${res.status})`;
    throw new Error(msg);
  }

  const raw = String(data?.choices?.[0]?.message?.content ?? "").trim();
  if (!raw) {
    throw new Error("NVIDIA Nemotron returned an empty response.");
  }

  const cleaned = raw
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();

  return JSON.parse(cleaned) as T;
}
