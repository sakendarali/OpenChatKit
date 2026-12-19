import { ProviderId } from '@/types';
import { AIProviderAdapter } from './adapter';
import { OpenAIAdapter } from './openai';
import { GeminiAdapter } from './gemini';
import { AnthropicAdapter } from './anthropic';
import { OpenRouterAdapter } from './openrouter';

const defaultAdapters: [ProviderId, AIProviderAdapter][] = [
  ['openai', new OpenAIAdapter()],
  ['gemini', new GeminiAdapter()],
  ['anthropic', new AnthropicAdapter()],
  ['openrouter', new OpenRouterAdapter()],
];

const adapters: Map<ProviderId, AIProviderAdapter> = new Map(defaultAdapters);

export function getProviderAdapter(providerId: ProviderId): AIProviderAdapter {
  const adapter = adapters.get(providerId);
  if (!adapter) {
    throw new Error(`Provider adapter for "${providerId}" is not registered.`);
  }
  return adapter;
}

export function registerProviderAdapter(adapter: AIProviderAdapter): void {
  adapters.set(adapter.id, adapter);
}

export * from './adapter';
