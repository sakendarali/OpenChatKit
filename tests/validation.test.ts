import { describe, it, expect } from 'vitest';
import {
  ChatRequestSchema,
  CreateConversationSchema,
  SaveProviderKeySchema,
  RegisterUserSchema,
} from '../lib/validation/schemas';

describe('Zod Validation Schemas', () => {
  it('validates correct ChatRequestSchema', () => {
    const valid = {
      provider: 'openai',
      model: 'gpt-4o',
      messages: [{ role: 'user', content: 'Hello AI' }],
      temperature: 0.7,
      maxTokens: 2048,
    };
    const res = ChatRequestSchema.safeParse(valid);
    expect(res.success).toBe(true);
  });

  it('rejects empty message content or missing messages', () => {
    const invalid = {
      provider: 'openai',
      model: 'gpt-4o',
      messages: [],
    };
    const res = ChatRequestSchema.safeParse(invalid);
    expect(res.success).toBe(false);
  });

  it('validates provider key saving schema', () => {
    const valid = {
      provider: 'anthropic',
      apiKey: 'sk-ant-api03-1234567890abcdef',
    };
    expect(SaveProviderKeySchema.safeParse(valid).success).toBe(true);

    const tooShort = {
      provider: 'anthropic',
      apiKey: '123',
    };
    expect(SaveProviderKeySchema.safeParse(tooShort).success).toBe(false);
  });

  it('validates user registration schema', () => {
    const valid = {
      name: 'Alice Cooper',
      email: 'alice@example.com',
      password: 'strongpassword123',
    };
    expect(RegisterUserSchema.safeParse(valid).success).toBe(true);

    const badEmail = {
      name: 'Alice',
      email: 'invalid-email',
      password: 'password123',
    };
    expect(RegisterUserSchema.safeParse(badEmail).success).toBe(false);
  });
});
