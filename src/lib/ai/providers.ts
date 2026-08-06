export const AI_PROVIDERS = ["openai", "groq", "gemini", "anthropic"] as const;
export type AiProviderId = (typeof AI_PROVIDERS)[number];

export type AiProviderMeta = {
  id: AiProviderId;
  name: string;
  description: string;
  keyPlaceholder: string;
  defaultModel: string;
  models: { id: string; label: string }[];
  docsUrl: string;
};

export const AI_PROVIDER_META: Record<AiProviderId, AiProviderMeta> = {
  openai: {
    id: "openai",
    name: "OpenAI",
    description: "GPT models via OpenAI API. You are billed by OpenAI.",
    keyPlaceholder: "sk-proj-… or sk-…",
    defaultModel: "gpt-4o-mini",
    models: [
      { id: "gpt-4o-mini", label: "GPT-4o Mini" },
      { id: "gpt-4o", label: "GPT-4o" },
      { id: "gpt-4.1-mini", label: "GPT-4.1 Mini" },
      { id: "gpt-4.1", label: "GPT-4.1" },
    ],
    docsUrl: "https://platform.openai.com/api-keys",
  },
  groq: {
    id: "groq",
    name: "Groq",
    description: "Fast open models on Groq. You are billed by Groq.",
    keyPlaceholder: "gsk_…",
    defaultModel: "llama-3.3-70b-versatile",
    models: [
      { id: "llama-3.3-70b-versatile", label: "Llama 3.3 70B" },
      { id: "llama-3.1-8b-instant", label: "Llama 3.1 8B Instant" },
      { id: "openai/gpt-oss-120b", label: "GPT-OSS 120B" },
      { id: "qwen/qwen3-32b", label: "Qwen3 32B" },
    ],
    docsUrl: "https://console.groq.com/keys",
  },
  gemini: {
    id: "gemini",
    name: "Google Gemini",
    description: "Gemini models via Google AI. You are billed by Google.",
    keyPlaceholder: "AIza…",
    defaultModel: "gemini-2.0-flash",
    models: [
      { id: "gemini-2.0-flash", label: "Gemini 2.0 Flash" },
      { id: "gemini-2.0-flash-lite", label: "Gemini 2.0 Flash Lite" },
      { id: "gemini-1.5-flash", label: "Gemini 1.5 Flash" },
      { id: "gemini-1.5-pro", label: "Gemini 1.5 Pro" },
    ],
    docsUrl: "https://aistudio.google.com/apikey",
  },
  anthropic: {
    id: "anthropic",
    name: "Anthropic",
    description: "Claude models via Anthropic API. You are billed by Anthropic.",
    keyPlaceholder: "sk-ant-…",
    defaultModel: "claude-3-5-haiku-latest",
    models: [
      { id: "claude-3-5-haiku-latest", label: "Claude 3.5 Haiku" },
      { id: "claude-3-5-sonnet-latest", label: "Claude 3.5 Sonnet" },
      { id: "claude-sonnet-4-20250514", label: "Claude Sonnet 4" },
    ],
    docsUrl: "https://console.anthropic.com/settings/keys",
  },
};

export function isAiProvider(value: string): value is AiProviderId {
  return (AI_PROVIDERS as readonly string[]).includes(value);
}

export type ChatResult = { text: string; tokens: number };

async function callOpenAiCompatible(
  baseUrl: string,
  apiKey: string,
  model: string,
  systemHint: string,
  prompt: string,
  label: string
): Promise<ChatResult> {
  const res = await fetch(`${baseUrl}/chat/completions`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model,
      messages: [
        { role: "system", content: systemHint || "You are a helpful assistant." },
        { role: "user", content: prompt },
      ],
      temperature: 0.7,
    }),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error?.message ?? `${label} request failed`);
  }
  return {
    text: (data.choices?.[0]?.message?.content as string) ?? "",
    tokens: Number(data.usage?.total_tokens ?? Math.ceil((prompt.length + systemHint.length) / 4)),
  };
}

async function callAnthropic(
  apiKey: string,
  model: string,
  systemHint: string,
  prompt: string
): Promise<ChatResult> {
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model,
      max_tokens: 4096,
      system: systemHint || "You are a helpful assistant.",
      messages: [{ role: "user", content: prompt }],
    }),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error?.message ?? "Anthropic request failed");
  }
  const text =
    Array.isArray(data.content)
      ? data.content
          .filter((b: { type?: string }) => b.type === "text")
          .map((b: { text?: string }) => b.text ?? "")
          .join("")
      : "";
  return {
    text,
    tokens: Number(data.usage?.input_tokens ?? 0) + Number(data.usage?.output_tokens ?? 0),
  };
}

export async function callAiProvider(opts: {
  provider: AiProviderId;
  apiKey: string;
  model: string;
  systemHint: string;
  prompt: string;
}): Promise<ChatResult> {
  const { provider, apiKey, model, systemHint, prompt } = opts;
  const meta = AI_PROVIDER_META[provider];
  const resolvedModel = model.trim() || meta.defaultModel;

  switch (provider) {
    case "openai":
      return callOpenAiCompatible(
        "https://api.openai.com/v1",
        apiKey,
        resolvedModel,
        systemHint,
        prompt,
        "OpenAI"
      );
    case "groq":
      return callOpenAiCompatible(
        "https://api.groq.com/openai/v1",
        apiKey,
        resolvedModel,
        systemHint,
        prompt,
        "Groq"
      );
    case "gemini":
      return callOpenAiCompatible(
        "https://generativelanguage.googleapis.com/v1beta/openai",
        apiKey,
        resolvedModel,
        systemHint,
        prompt,
        "Gemini"
      );
    case "anthropic":
      return callAnthropic(apiKey, resolvedModel, systemHint, prompt);
    default:
      throw new Error("Unsupported AI provider");
  }
}
