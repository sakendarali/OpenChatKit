import { ProviderId, ChatStreamChunk } from '@/types';

export interface ProviderChatParams {
  apiKey: string;
  model: string;
  messages: Array<{
    role: 'user' | 'assistant' | 'system';
    content: string;
  }>;
  systemPrompt?: string | null;
  temperature?: number;
  maxTokens?: number;
  signal?: AbortSignal;
}

export interface AIProviderAdapter {
  id: ProviderId;
  name: string;
  testConnection(apiKey: string): Promise<{ success: boolean; error?: string }>;
  streamChat(params: ProviderChatParams): AsyncGenerator<ChatStreamChunk, void, unknown>;
}
