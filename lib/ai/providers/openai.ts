import { AIProviderAdapter, ProviderChatParams } from './adapter';
import { ChatStreamChunk } from '@/types';

export class OpenAIAdapter implements AIProviderAdapter {
  id = 'openai' as const;
  name = 'OpenAI';

  async testConnection(apiKey: string): Promise<{ success: boolean; error?: string }> {
    try {
      const res = await fetch('https://api.openai.com/v1/models', {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${apiKey}`,
        },
      });

      if (!res.ok) {
        const errorJson = await res.json().catch(() => ({}));
        const message = errorJson.error?.message || `OpenAI API returned status ${res.status}`;
        return { success: false, error: message };
      }

      return { success: true };
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Network error testing OpenAI API connection';
      return { success: false, error: message };
    }
  }

  async *streamChat(params: ProviderChatParams): AsyncGenerator<ChatStreamChunk, void, unknown> {
    const { apiKey, model, messages, systemPrompt, temperature = 0.7, maxTokens = 2048, signal } = params;

    const formattedMessages: Array<{ role: string; content: string }> = [];

    // Add system prompt if provided and model is not o1 (o1 uses user/developer messages)
    if (systemPrompt && !model.startsWith('o1')) {
      formattedMessages.push({ role: 'system', content: systemPrompt });
    }

    for (const msg of messages) {
      formattedMessages.push({
        role: msg.role === 'assistant' ? 'assistant' : msg.role === 'system' ? 'system' : 'user',
        content: msg.content,
      });
    }

    const payload: Record<string, unknown> = {
      model,
      messages: formattedMessages,
      stream: true,
      stream_options: { include_usage: true },
    };

    // o1 models don't support custom temperature
    if (!model.startsWith('o1')) {
      payload.temperature = temperature;
      payload.max_tokens = maxTokens;
    } else {
      payload.max_completion_tokens = maxTokens;
    }

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify(payload),
      signal,
    });

    if (!response.ok) {
      const errorJson = await response.json().catch(() => ({}));
      const message = errorJson.error?.message || `OpenAI request failed with status ${response.status}`;
      yield { error: message, done: true };
      return;
    }

    if (!response.body) {
      yield { error: 'Empty response body from OpenAI', done: true };
      return;
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';

    try {
      while (true) {
        const { value, done } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          const trimmed = line.trim();
          if (!trimmed || !trimmed.startsWith('data: ')) continue;

          const dataStr = trimmed.slice(6);
          if (dataStr === '[DONE]') {
            return;
          }

          try {
            const parsed = JSON.parse(dataStr);
            const delta = parsed.choices?.[0]?.delta?.content;
            if (delta) {
              yield { content: delta };
            }

            if (parsed.usage) {
              yield {
                usage: {
                  promptTokens: parsed.usage.prompt_tokens || 0,
                  completionTokens: parsed.usage.completion_tokens || 0,
                  totalTokens: parsed.usage.total_tokens || 0,
                },
              };
            }
          } catch {
            // Ignore partial/unparseable json lines
          }
        }
      }
    } finally {
      reader.releaseLock();
    }
  }
}
