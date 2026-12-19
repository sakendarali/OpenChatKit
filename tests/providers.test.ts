import { describe, it, expect, vi } from 'vitest';
import { getAllProviders, getProvider, getModel, getDefaultModel } from '../lib/ai/registry';
import { OpenAIAdapter } from '../lib/ai/providers/openai';
import { GeminiAdapter } from '../lib/ai/providers/gemini';
import { AnthropicAdapter } from '../lib/ai/providers/anthropic';
import { OpenRouterAdapter } from '../lib/ai/providers/openrouter';

describe('AI Provider Registry', () => {
  it('registers all 4 core providers', () => {
    const providers = getAllProviders();
    const ids = providers.map((p) => p.id);
    expect(ids).toContain('openai');
    expect(ids).toContain('gemini');
    expect(ids).toContain('anthropic');
    expect(ids).toContain('openrouter');
  });

  it('retrieves specific provider models correctly', () => {
    const openai = getProvider('openai');
    expect(openai).toBeDefined();
    expect(openai?.models.some((m) => m.id === 'gpt-6.2-sol')).toBe(true);

    const geminiModel = getModel('gemini', 'gemini-3.1-pro-preview');
    expect(geminiModel).toBeDefined();
    expect(geminiModel?.contextWindow).toBe(2000000);

    const defaultAnthropic = getDefaultModel('anthropic');
    expect(defaultAnthropic.id).toBe('claude-opus-5-5');
  });
});

describe('Provider Adapters (Mocked Network)', () => {
  it('OpenAI adapter handles connection failure gracefully', async () => {
    const adapter = new OpenAIAdapter();
    // Mock global fetch to return 401
    const originalFetch = global.fetch;
    global.fetch = vi.fn().mockResolvedValue({
      ok: false,
      status: 401,
      json: async () => ({ error: { message: 'Incorrect API key provided' } }),
    } as any);

    try {
      const result = await adapter.testConnection('sk-invalid');
      expect(result.success).toBe(false);
      expect(result.error).toContain('Incorrect API key provided');
    } finally {
      global.fetch = originalFetch;
    }
  });

  it('Gemini adapter testConnection succeeds on 200 response', async () => {
    const adapter = new GeminiAdapter();
    const originalFetch = global.fetch;
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ models: [] }),
    } as any);

    try {
      const result = await adapter.testConnection('valid-test-key');
      expect(result.success).toBe(true);
    } finally {
      global.fetch = originalFetch;
    }
  });

  it('Anthropic adapter streamChat formats output deltas', async () => {
    const adapter = new AnthropicAdapter();
    const ssePayload = [
      'data: {"type": "message_start", "message": {"usage": {"input_tokens": 15}}}\n\n',
      'data: {"type": "content_block_delta", "delta": {"type": "text_delta", "text": "Hello"}}\n\n',
      'data: {"type": "content_block_delta", "delta": {"type": "text_delta", "text": " world!"}}\n\n',
      'data: {"type": "message_delta", "usage": {"output_tokens": 5}}\n\n',
    ].join('');

    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      start(controller) {
        controller.enqueue(encoder.encode(ssePayload));
        controller.close();
      },
    });

    const originalFetch = global.fetch;
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      body: stream,
    } as any);

    try {
      const chunks = [];
      for await (const chunk of adapter.streamChat({
        apiKey: 'test-key',
        model: 'claude-sonnet-5-5',
        messages: [{ role: 'user', content: 'hi' }],
      })) {
        chunks.push(chunk);
      }

      const text = chunks.filter((c) => c.content).map((c) => c.content).join('');
      expect(text).toBe('Hello world!');

      const usageChunk = chunks.find((c) => c.usage);
      expect(usageChunk?.usage?.promptTokens).toBe(15);
      expect(usageChunk?.usage?.completionTokens).toBe(5);
      expect(usageChunk?.usage?.totalTokens).toBe(20);
    } finally {
      global.fetch = originalFetch;
    }
  });
});
