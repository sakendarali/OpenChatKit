import { AIProviderAdapter, ProviderChatParams } from './adapter';
import { ChatStreamChunk } from '@/types';

export class AnthropicAdapter implements AIProviderAdapter {
  id = 'anthropic' as const;
  name = 'Anthropic Claude';

  async testConnection(apiKey: string): Promise<{ success: boolean; error?: string }> {
    try {
      // Testing with minimal 1-token message to verify authentication
      const res = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'x-api-key': apiKey,
          'anthropic-version': '2023-06-01',
          'content-type': 'application/json',
        },
        body: JSON.stringify({
          model: 'claude-3-5-haiku-20241022',
          max_tokens: 1,
          messages: [{ role: 'user', content: 'test' }],
        }),
      });

      if (!res.ok) {
        const errorJson = await res.json().catch(() => ({}));
        const message = errorJson.error?.message || `Anthropic API returned status ${res.status}`;
        return { success: false, error: message };
      }

      return { success: true };
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Network error testing Anthropic connection';
      return { success: false, error: message };
    }
  }

  async *streamChat(params: ProviderChatParams): AsyncGenerator<ChatStreamChunk, void, unknown> {
    const { apiKey, model, messages, systemPrompt, temperature = 0.7, maxTokens = 2048, signal } = params;

    const formattedMessages: Array<{ role: 'user' | 'assistant'; content: string }> = [];

    for (const msg of messages) {
      if (msg.role === 'system') continue;
      formattedMessages.push({
        role: msg.role === 'assistant' ? 'assistant' : 'user',
        content: msg.content,
      });
    }

    const payload: Record<string, unknown> = {
      model,
      messages: formattedMessages,
      max_tokens: maxTokens,
      temperature,
      stream: true,
    };

    if (systemPrompt) {
      payload.system = systemPrompt;
    }

    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
        'content-type': 'application/json',
      },
      body: JSON.stringify(payload),
      signal,
    });

    if (!response.ok) {
      const errorJson = await response.json().catch(() => ({}));
      const message = errorJson.error?.message || `Anthropic request failed with status ${response.status}`;
      yield { error: message, done: true };
      return;
    }

    if (!response.body) {
      yield { error: 'Empty response body from Anthropic', done: true };
      return;
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';
    let promptTokens = 0;
    let completionTokens = 0;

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
          try {
            const parsed = JSON.parse(dataStr);

            if (parsed.type === 'message_start' && parsed.message?.usage) {
              promptTokens = parsed.message.usage.input_tokens || 0;
            }

            if (parsed.type === 'content_block_delta' && parsed.delta?.text) {
              yield { content: parsed.delta.text };
            }

            if (parsed.type === 'message_delta' && parsed.usage) {
              completionTokens = parsed.usage.output_tokens || 0;
              yield {
                usage: {
                  promptTokens,
                  completionTokens,
                  totalTokens: promptTokens + completionTokens,
                },
              };
            }
          } catch {
            // Ignore unparseable lines
          }
        }
      }
    } finally {
      reader.releaseLock();
    }
  }
}
