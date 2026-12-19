import { z } from 'zod';

export const ProviderIdSchema = z.enum(['openai', 'gemini', 'anthropic', 'openrouter']);

export const ChatMessageSchema = z.object({
  id: z.string().optional(),
  role: z.enum(['user', 'assistant', 'system']),
  content: z.string().min(1, 'Message content cannot be empty'),
});

export const ChatRequestSchema = z.object({
  conversationId: z.string().optional(),
  provider: ProviderIdSchema,
  model: z.string().min(1, 'Model name is required'),
  messages: z.array(ChatMessageSchema).min(1, 'At least one message is required'),
  systemPrompt: z.string().max(4000).optional().nullable(),
  temperature: z.number().min(0).max(2).optional().default(0.7),
  maxTokens: z.number().int().min(1).max(32768).optional().default(2048),
  stream: z.boolean().optional().default(true),
});

export const CreateConversationSchema = z.object({
  title: z.string().min(1).max(100).optional(),
  provider: ProviderIdSchema.default('openai'),
  model: z.string().min(1).default('gpt-6.2-sol'),
  systemPrompt: z.string().max(4000).optional().nullable(),
});

export const UpdateConversationSchema = z.object({
  title: z.string().min(1).max(100).optional(),
  provider: ProviderIdSchema.optional(),
  model: z.string().min(1).optional(),
  systemPrompt: z.string().max(4000).optional().nullable(),
  archived: z.boolean().optional(),
});

export const SaveProviderKeySchema = z.object({
  provider: ProviderIdSchema,
  apiKey: z.string().min(5, 'API key must be at least 5 characters').max(500),
});

export const TestProviderKeySchema = z.object({
  provider: ProviderIdSchema,
  apiKey: z.string().optional(), // optional if testing already saved key
});

export const UpdateSettingsSchema = z.object({
  theme: z.enum(['light', 'dark', 'system']).optional(),
  defaultProvider: ProviderIdSchema.optional(),
  defaultModel: z.string().min(1).optional(),
  systemPrompt: z.string().max(4000).optional().nullable(),
  temperature: z.number().min(0).max(2).optional(),
  maxTokens: z.number().int().min(100).max(32768).optional(),
});

export const RegisterUserSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').max(50),
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters').max(100),
});

export const LoginUserSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});
