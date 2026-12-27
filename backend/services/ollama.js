export class AiError extends Error {
  constructor(code, status) {
    super(code);
    this.code = code;
    this.status = status;
  }
}

export async function generateReply(messages) {
  const ollamaUrl = (process.env.OLLAMA_URL || 'http://127.0.0.1:11434').replace(/\/+$/, '');
  const model = process.env.AI_MODEL || 'qwen3.5:2b';

  try {
    const res = await fetch(`${ollamaUrl}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model,
        messages,
        stream: false,
        think: false,
        options: {
          num_ctx: 2048,
          num_predict: 256,
        },
      }),
      signal: AbortSignal.timeout(90000),
    });

    if (!res.ok) {
      throw new AiError('AI_UNAVAILABLE', 502);
    }

    const data = await res.json();
    const content = data?.message?.content;
    if (typeof content !== 'string' || !content.trim()) {
      throw new AiError('AI_UNAVAILABLE', 502);
    }

    return content.trim();
  } catch (err) {
    if (err instanceof AiError) throw err;
    if (err?.name === 'TimeoutError' || err?.name === 'AbortError') {
      throw new AiError('AI_TIMEOUT', 504);
    }
    throw new AiError('AI_UNAVAILABLE', 502);
  }
}
