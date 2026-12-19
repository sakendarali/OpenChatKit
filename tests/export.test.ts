import { describe, it, expect } from 'vitest';
import { exportToMarkdown, exportToJSON } from '../lib/export';
import { Conversation, ChatMessage } from '../types';

describe('Export Library', () => {
  const mockConversation: Conversation = {
    id: 'test-conv-1',
    title: 'Test Architecture Chat',
    provider: 'openai',
    model: 'gpt-4o',
    systemPrompt: 'Be concise.',
    archived: false,
    createdAt: '2025-01-01T12:00:00.000Z',
    updatedAt: '2025-01-01T12:05:00.000Z',
  };

  const mockMessages: ChatMessage[] = [
    {
      id: 'm1',
      role: 'user',
      content: 'How do distributed locks work?',
      createdAt: '2025-01-01T12:00:10.000Z',
    },
    {
      id: 'm2',
      role: 'assistant',
      content: 'Distributed locks use consensus protocols like Redis Redlock or ZooKeeper.',
      promptTokens: 12,
      completionTokens: 25,
      totalTokens: 37,
      createdAt: '2025-01-01T12:00:15.000Z',
    },
  ];

  it('formats conversation into clean Markdown with metadata and token counts', () => {
    const md = exportToMarkdown(mockConversation, mockMessages);
    expect(md).toContain('# Test Architecture Chat');
    expect(md).toContain('**Provider:** openai | **Model:** gpt-4o');
    expect(md).toContain('> **System Instructions:**\n> Be concise.');
    expect(md).toContain('### 👤 User');
    expect(md).toContain('How do distributed locks work?');
    expect(md).toContain('### 🤖 Assistant');
    expect(md).toContain('Tokens: 37');
  });

  it('formats conversation into valid JSON with openchatkit schema metadata', () => {
    const jsonStr = exportToJSON(mockConversation, mockMessages);
    const parsed = JSON.parse(jsonStr);

    expect(parsed.openchatkit_version).toBe('1.0');
    expect(parsed.conversation.title).toBe('Test Architecture Chat');
    expect(parsed.conversation.messages).toHaveLength(2);
    expect(parsed.conversation.messages[1].tokens.total).toBe(37);
  });
});
