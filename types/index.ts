export type MessageRole = 'user' | 'assistant' | 'system';

export interface ChatMessage {
  id: string;
  conversationId?: string;
  role: MessageRole;
  content: string;
  promptTokens?: number | null;
  completionTokens?: number | null;
  totalTokens?: number | null;
  createdAt: string | Date;
  updatedAt?: string | Date;
  status?: 'pending' | 'streaming' | 'complete' | 'error';
  error?: string;
}

export type ProviderId = 'openai' | 'gemini' | 'anthropic' | 'openrouter';

export interface ModelDefinition {
  id: string;
  name: string;
  provider: ProviderId;
  description: string;
  contextWindow: number;
  maxOutputTokens: number;
  supportsStreaming: boolean;
  supportsSystemPrompt: boolean;
  recommended?: boolean;
}

export interface ProviderDefinition {
  id: ProviderId;
  name: string;
  description: string;
  website: string;
  docsUrl: string;
  keyPlaceholder: string;
  models: ModelDefinition[];
  requiresApiKey: boolean;
}

export interface Conversation {
  id: string;
  userId?: string;
  title: string;
  provider: ProviderId;
  model: string;
  systemPrompt?: string | null;
  temperature?: number;
  maxTokens?: number;
  archived: boolean;
  createdAt: string | Date;
  updatedAt: string | Date;
  messages?: ChatMessage[];
  _count?: {
    messages: number;
  };
}

export interface UserSettings {
  id?: string;
  userId?: string;
  theme: 'light' | 'dark' | 'system';
  defaultProvider: ProviderId;
  defaultModel: string;
  systemPrompt?: string | null;
  temperature: number;
  maxTokens: number;
}

export interface ProviderKeyStatus {
  provider: ProviderId;
  configured: boolean;
  updatedAt?: string | Date;
}

export interface ChatStreamChunk {
  content?: string;
  error?: string;
  done?: boolean;
  usage?: {
    promptTokens: number;
    completionTokens: number;
    totalTokens: number;
  };
}

export interface PromptTemplate {
  id: string;
  title: string;
  description: string;
  category: string;
  prompt: string;
}
