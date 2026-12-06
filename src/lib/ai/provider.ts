import { prisma } from "@/lib/db";
import { decryptText } from "@/lib/crypto";

export type AiProviderType = "GEMINI" | "OPENAI" | "ANTHROPIC" | "CUSTOM";

export const AI_PROVIDER_DEFAULTS: Record<
  AiProviderType,
  { label: string; defaultModel: string; models: string[]; defaultBaseUrl?: string }
> = {
  GEMINI: {
    label: "Google Gemini (Mặc định)",
    defaultModel: "gemini-2.5-flash",
    models: ["gemini-2.5-flash", "gemini-2.5-pro", "gemini-2.0-flash"],
  },
  OPENAI: {
    label: "OpenAI",
    defaultModel: "gpt-4o-mini",
    models: ["gpt-4o-mini", "gpt-4o", "gpt-4.1-mini"],
    defaultBaseUrl: "https://api.openai.com/v1",
  },
  ANTHROPIC: {
    label: "Anthropic Claude",
    defaultModel: "claude-3-5-sonnet-latest",
    models: ["claude-3-5-sonnet-latest", "claude-3-5-haiku-latest"],
  },
  CUSTOM: {
    label: "Custom (OpenAI-compatible / Ollama / OpenRouter)",
    defaultModel: "openai/gpt-4o-mini",
    models: ["openai/gpt-4o-mini", "google/gemini-2.5-flash", "llama3.1"],
    defaultBaseUrl: "https://openrouter.ai/api/v1",
  },
};

export interface ResolvedAiConfig {
  provider: AiProviderType;
  modelName: string;
  apiKey: string;
  baseUrl?: string | null;
}

export async function resolveAiConfig(
  userId: string,
  requestedProvider?: AiProviderType
): Promise<ResolvedAiConfig> {
  const userConfigs = await prisma.aiProviderConfig.findMany({
    where: { userId },
  });

  let picked = requestedProvider
    ? userConfigs.find((c) => c.provider === requestedProvider)
    : userConfigs.find((c) => c.isDefault) ||
      userConfigs.find((c) => c.provider === "GEMINI") ||
      userConfigs[0];

  if (!picked) {
    const systemConfigs = await prisma.aiProviderConfig.findMany({
      where: { userId: null },
    });
    picked = requestedProvider
      ? systemConfigs.find((c) => c.provider === requestedProvider)
      : systemConfigs.find((c) => c.isDefault) ||
        systemConfigs.find((c) => c.provider === "GEMINI") ||
        systemConfigs[0];
  }

  if (picked) {
    return {
      provider: picked.provider as AiProviderType,
      modelName: picked.modelName,
      apiKey: decryptText(picked.apiKeyEnc),
      baseUrl: picked.baseUrl,
    };
  }

  // Fallback to environment GEMINI_API_KEY
  const envGemini = process.env.GEMINI_API_KEY?.trim();
  if (envGemini && (!requestedProvider || requestedProvider === "GEMINI")) {
    return {
      provider: "GEMINI",
      modelName: AI_PROVIDER_DEFAULTS.GEMINI.defaultModel,
      apiKey: envGemini,
    };
  }

  throw new Error(
    "Chưa cấu hình AI API Key. Vui lòng vào mục Cài đặt -> Cấu hình AI để nhập API Key (mặc định Google Gemini)."
  );
}

function extractJsonText(raw: string): string {
  const trimmed = raw.trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenced && fenced[1]) {
    return fenced[1].trim();
  }
  const firstBrace = trimmed.indexOf("{");
  const lastBrace = trimmed.lastIndexOf("}");
  if (firstBrace !== -1 && lastBrace > firstBrace) {
    return trimmed.slice(firstBrace, lastBrace + 1);
  }
  return trimmed;
}

export async function callAiJson<T>(
  config: ResolvedAiConfig,
  systemPrompt: string,
  userPrompt: string
): Promise<T> {
  let rawText = "";

  if (config.provider === "GEMINI") {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      config.modelName
    )}:generateContent?key=${encodeURIComponent(config.apiKey)}`;

    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemPrompt }] },
        contents: [{ role: "user", parts: [{ text: userPrompt }] }],
        generationConfig: {
          temperature: 0.3,
          responseMimeType: "application/json",
        },
      }),
    });

    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`Gemini API lỗi (${res.status}): ${errText.slice(0, 300)}`);
    }

    const data = await res.json();
    rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
  } else if (config.provider === "OPENAI" || config.provider === "CUSTOM") {
    const base = (
      config.baseUrl ||
      AI_PROVIDER_DEFAULTS[config.provider].defaultBaseUrl ||
      "https://api.openai.com/v1"
    ).replace(/\/+$/, "");

    const res = await fetch(`${base}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${config.apiKey}`,
      },
      body: JSON.stringify({
        model: config.modelName,
        temperature: 0.3,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
      }),
    });

    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`${config.provider} API lỗi (${res.status}): ${errText.slice(0, 300)}`);
    }

    const data = await res.json();
    rawText = data?.choices?.[0]?.message?.content || "";
  } else if (config.provider === "ANTHROPIC") {
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": config.apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: config.modelName,
        max_tokens: 4096,
        temperature: 0.3,
        system: systemPrompt,
        messages: [{ role: "user", content: userPrompt }],
      }),
    });

    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`Anthropic API lỗi (${res.status}): ${errText.slice(0, 300)}`);
    }

    const data = await res.json();
    rawText = data?.content?.[0]?.text || "";
  }

  if (!rawText) {
    throw new Error("Nhà cung cấp AI không trả về nội dung.");
  }

  try {
    return JSON.parse(extractJsonText(rawText)) as T;
  } catch {
    throw new Error("AI trả về định dạng JSON không hợp lệ. Vui lòng thử lại.");
  }
}
