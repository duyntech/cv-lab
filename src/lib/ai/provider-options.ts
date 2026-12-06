/** Client-safe list of AI providers for dropdowns. */
export type AiProviderKey = "GEMINI" | "OPENAI" | "ANTHROPIC" | "CUSTOM";

export const AI_PROVIDER_OPTIONS: ReadonlyArray<{
  value: AiProviderKey;
  label: string;
  short: string;
  hint: string;
}> = [
  { value: "GEMINI", label: "Google Gemini (Mặc định)", short: "Gemini", hint: "gemini-2.5-flash, gemini-2.5-pro…" },
  { value: "OPENAI", label: "OpenAI", short: "OpenAI", hint: "gpt-4o-mini, gpt-4o, gpt-4.1-mini…" },
  { value: "ANTHROPIC", label: "Anthropic Claude", short: "Claude", hint: "Claude Sonnet, Haiku…" },
  { value: "CUSTOM", label: "Custom", short: "Custom", hint: "OpenAI-compatible / Ollama / OpenRouter" },
];
