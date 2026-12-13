// Provider-neutral chat client for any OpenAI-compatible endpoint (OpenAI, Ollama, self-hosted gateways).
export function providerConfig(env: Record<string, string | undefined> = process.env) {
  const provider = env.AI_PROVIDER;
  if (provider === "openai" && env.OPENAI_API_KEY && env.OPENAI_MODEL)
    return { provider, url: `${env.OPENAI_BASE_URL || "https://api.openai.com/v1"}/chat/completions`, key: env.OPENAI_API_KEY, model: env.OPENAI_MODEL };
  if (provider === "ollama" && env.OLLAMA_MODEL)
    return { provider, url: `${env.OLLAMA_BASE_URL || "http://localhost:11434"}/v1/chat/completions`, key: "", model: env.OLLAMA_MODEL };
  return null;
}

export interface ChatMessage { role: "system" | "user" | "assistant"; content: string; }

export async function complete(messages: ChatMessage[]): Promise<string | null> {
  const cfg = providerConfig();
  if (!cfg) return null;
  const res = await fetch(cfg.url, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...(cfg.key ? { Authorization: `Bearer ${cfg.key}` } : {}) },
    body: JSON.stringify({ model: cfg.model, messages }),
    signal: AbortSignal.timeout(25_000),
  });
  if (!res.ok) throw new Error(`model provider responded ${res.status}`);
  const data = await res.json();
  const text = data?.choices?.[0]?.message?.content;
  return typeof text === "string" && text.trim() ? text : null;
}
