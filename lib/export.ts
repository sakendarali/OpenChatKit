import { Conversation, ChatMessage } from '@/types';

/**
 * Converts a conversation and its messages into a beautifully formatted Markdown string.
 */
export function exportToMarkdown(conversation: Conversation, messages: ChatMessage[]): string {
  let md = `# ${conversation.title}\n\n`;
  md += `**Provider:** ${conversation.provider} | **Model:** ${conversation.model}\n`;
  md += `**Date:** ${new Date(conversation.createdAt).toLocaleDateString()} ${new Date(conversation.createdAt).toLocaleTimeString()}\n\n`;

  if (conversation.systemPrompt) {
    md += `> **System Instructions:**\n> ${conversation.systemPrompt.replace(/\n/g, '\n> ')}\n\n`;
  }

  md += `---\n\n`;

  for (const msg of messages) {
    const roleTitle = msg.role === 'user' ? '👤 User' : msg.role === 'assistant' ? '🤖 Assistant' : '⚙️ System';
    md += `### ${roleTitle}\n\n`;
    md += `${msg.content}\n\n`;
    if (msg.totalTokens) {
      md += `*Tokens: ${msg.totalTokens} (Prompt: ${msg.promptTokens || 0}, Completion: ${msg.completionTokens || 0})*\n\n`;
    }
  }

  return md;
}

/**
 * Converts a conversation and its messages into a clean JSON structure.
 */
export function exportToJSON(conversation: Conversation, messages: ChatMessage[]): string {
  const data = {
    openchatkit_version: '1.0',
    exported_at: new Date().toISOString(),
    conversation: {
      id: conversation.id,
      title: conversation.title,
      provider: conversation.provider,
      model: conversation.model,
      systemPrompt: conversation.systemPrompt,
      createdAt: conversation.createdAt,
      updatedAt: conversation.updatedAt,
      messages: messages.map((m) => ({
        id: m.id,
        role: m.role,
        content: m.content,
        createdAt: m.createdAt,
        tokens: m.totalTokens
          ? {
              prompt: m.promptTokens,
              completion: m.completionTokens,
              total: m.totalTokens,
            }
          : undefined,
      })),
    },
  };

  return JSON.stringify(data, null, 2);
}

/**
 * Triggers a client-side file download.
 */
export function downloadFile(content: string, filename: string, mimeType: string): void {
  if (typeof window === 'undefined') return;
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
