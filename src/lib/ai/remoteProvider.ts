import type { AIProvider, DecodeResult, EmotionInput, Reflection, Tone } from "./types";
import { getAISettings, CURRENT_MODEL } from "./settings";

const SYSTEM = `You are a warm, careful reflection assistant inside MindConnect.
Rules:
- Help the user understand THEIR feelings and interpretations; never claim what a third party truly thinks or feels.
- Do not treat guesses as facts. Do not over-analyze punctuation, read receipts, or single words.
- Do not use psychiatric diagnosis labels. Do not encourage checking messages repeatedly.
- Encourage calm, direct, non-manipulative communication.
- If the user hints at harming self or others, gently suggest contacting trusted people or professional help.
- Keep each section to 1–3 short sentences. Empathetic, plain language.
- Reply in the same language the user wrote in (Traditional Chinese, Simplified Chinese, or English).`;

/** Google Gemini free-tier API (API key from Google AI Studio). */
async function callGemini(userPrompt: string): Promise<string> {
  const settings = await getAISettings();
  const key = settings.apiKey?.trim();
  if (!key) {
    throw new Error("NO_API_KEY");
  }
  if (!settings.consentAccepted) {
    throw new Error("NO_CONSENT");
  }

  const model = CURRENT_MODEL; // 固定使用目前模型，忽略本機舊設定
  const url =
    `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(key)}`;

  const res = await fetch(url, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: SYSTEM }] },
      contents: [{ role: "user", parts: [{ text: userPrompt }] }],
      generationConfig: {
        temperature: 0.7,
        maxOutputTokens: 1024,
      },
    }),
  });

  if (!res.ok) {
    let detail = "";
    try {
      const err = await res.json();
      detail = err?.error?.message || JSON.stringify(err);
    } catch {
      detail = await res.text();
    }
    throw new Error(`Gemini API ${res.status}: ${detail}`);
  }

  const data = await res.json();
  const text = data?.candidates?.[0]?.content?.parts
    ?.map((p: { text?: string }) => p.text || "")
    .join("");
  if (typeof text !== "string" || !text.trim()) {
    throw new Error("Empty response from Gemini");
  }
  return text.trim();
}

function parseJsonBlock<T>(raw: string): T {
  const fenced = raw.match(/```(?:json)?\s*([\s\S]*?)```/);
  const candidate = fenced ? fenced[1].trim() : raw.trim();
  const start = candidate.indexOf("{");
  const end = candidate.lastIndexOf("}");
  if (start === -1 || end === -1) throw new Error("Invalid JSON in AI response");
  return JSON.parse(candidate.slice(start, end + 1)) as T;
}

const remoteProvider: AIProvider = {
  id: "remote",

  async available() {
    try {
      const s = await getAISettings();
      return Boolean(s.apiKey?.trim() && s.consentAccepted);
    } catch {
      return false;
    }
  },

  async decode(input: string): Promise<DecodeResult> {
    const prompt = `Help the user sort a message situation. Return ONLY JSON with keys A,B,C,D,E (strings):
A = objective facts
B = the user's likely interpretation/guesses
C = other possible explanations
D = emotional understanding
E = a gentle next step
User input:
"""
${input}
"""`;
    const raw = await callGemini(prompt);
    const obj = parseJsonBlock<DecodeResult>(raw);
    if (!obj.A || !obj.B || !obj.C || !obj.D || !obj.E) {
      throw new Error("Incomplete decode result");
    }
    return obj;
  },

  async reflect(input: EmotionInput): Promise<Reflection> {
    const answers = Object.entries(input.answers || {})
      .map(([k, v]) => `${k}: ${v}`)
      .join("\n");
    const prompt = `Help the user gently sort their emotion. Focus on THEIR feelings and needs only—never claim what another person thinks.
Emotion label: "${input.emotion}"
User answers:
${answers}

Return ONLY JSON with keys:
{
  "reflection": "1-3 sentences: overall empathetic summary",
  "validation": "1-2 sentences: normalize the feeling without toxic positivity",
  "insight": "1-2 sentences: possible inner needs (not mind-reading others)",
  "questions": ["three gentle self-reflection questions"],
  "nextStep": "1-2 sentences: a calm, optional next step (no manipulation)"
}`;
    const raw = await callGemini(prompt);
    const obj = parseJsonBlock<Reflection>(raw);
    if (!obj.reflection || !Array.isArray(obj.questions)) {
      throw new Error("Incomplete reflection result");
    }
    return obj;
  },

  async suggestReplies(input: string, tone: Tone): Promise<string[]> {
    const toneHint: Record<Tone, string> = {
      natural: "natural everyday",
      gentle: "gentle feeling-sharing",
      clear: "clear needs",
      ask: "curious questions",
      boundary: "boundaries / soft no",
    };
    const prompt = `Suggest exactly 3 reply drafts in tone: ${toneHint[tone]}.
No manipulation, guilt-tripping, or testing the other person.
Return ONLY JSON: {"replies":["...","...","..."]}
Situation:
"""
${input}
"""`;
    const raw = await callGemini(prompt);
    const obj = parseJsonBlock<{ replies: string[] }>(raw);
    if (!Array.isArray(obj.replies) || obj.replies.length < 1) {
      throw new Error("Incomplete replies result");
    }
    return obj.replies.slice(0, 3);
  },
};

export default remoteProvider;
