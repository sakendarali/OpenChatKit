import { AIProviderAdapter, ProviderChatParams } from './adapter';
import { ChatStreamChunk } from '@/types';

interface AvailableGeminiModel {
  name: string;
  supportedGenerationMethods?: string[];
}

export class GeminiAdapter implements AIProviderAdapter {
  id = 'gemini' as const;
  name = 'Google Gemini';

  async testConnection(apiKey: string): Promise<{ success: boolean; error?: string }> {
    try {
      // Test listing models with v1beta, fallback to v1
      let res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`, {
        method: 'GET',
      });

      if (!res.ok) {
        res = await fetch(`https://generativelanguage.googleapis.com/v1/models?key=${apiKey}`, {
          method: 'GET',
        });
      }

      if (!res.ok) {
        const errorJson = await res.json().catch(() => ({}));
        const message = errorJson.error?.message || `Gemini API returned status ${res.status}`;
        return { success: false, error: message };
      }

      return { success: true };
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Network error testing Gemini API connection';
      return { success: false, error: message };
    }
  }

  /**
   * Discovers available models for the given API key that support generateContent
   */
  private async getAvailableModels(apiKey: string): Promise<string[]> {
    try {
      const urls = [
        `https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`,
        `https://generativelanguage.googleapis.com/v1/models?key=${apiKey}`,
      ];

      for (const url of urls) {
        const res = await fetch(url, { method: 'GET' });
        if (res.ok) {
          const data = await res.json();
          const models: AvailableGeminiModel[] = data.models || [];
          console.log('[GeminiAdapter] Raw models returned by Google:', models.map(m => ({ name: m.name, methods: m.supportedGenerationMethods })));
          const supported = models
            .filter((m) => m.supportedGenerationMethods?.includes('generateContent'))
            .map((m) => m.name.replace(/^models\//, ''));
          console.log('[GeminiAdapter] Supported generateContent models:', supported);
          if (supported.length > 0) {
            return supported;
          }
        }
      }
    } catch (err) {
      console.warn('Failed to dynamically query Gemini ListModels:', err);
    }
    return [];
  }

  async *streamChat(params: ProviderChatParams): AsyncGenerator<ChatStreamChunk, void, unknown> {
    const { apiKey, model, messages, systemPrompt, temperature = 0.7, maxTokens = 2048, signal } = params;

    // Transform messages to Gemini format: user | model
    const contents: Array<{ role: 'user' | 'model'; parts: Array<{ text: string }> }> = [];

    for (const msg of messages) {
      if (msg.role === 'system') continue;
      contents.push({
        role: msg.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: msg.content }],
      });
    }

    const payload: Record<string, unknown> = {
      contents,
      generationConfig: {
        temperature,
        maxOutputTokens: maxTokens,
      },
    };

    if (systemPrompt) {
      payload.system_instruction = {
        parts: [{ text: systemPrompt }],
      };
    }

    let cleanModel = model.replace(/^models\//, '');
    // Automatically map legacy or retired models to active Gemini 3.8 models
    if (
      cleanModel.startsWith('gemini-1.') ||
      cleanModel.startsWith('gemini-2.5') ||
      cleanModel === 'gemini-1.5-flash' ||
      cleanModel === 'gemini-1.5-pro'
    ) {
      cleanModel = 'gemini-3.8-flash';
    }

    // Candidate URLs to try in order (v1beta, v1, and specific model variants)
    const candidateUrls = [
      `https://generativelanguage.googleapis.com/v1beta/models/${cleanModel}:streamGenerateContent?alt=sse&key=${apiKey}`,
      `https://generativelanguage.googleapis.com/v1/models/${cleanModel}:streamGenerateContent?alt=sse&key=${apiKey}`,
    ];

    let response: Response | null = null;
    let lastError = '';
    let lastStatus = 0;

    for (const url of candidateUrls) {
      try {
        const res = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
          signal,
        });

        if (res.ok) {
          response = res;
          break;
        } else {
          const errData = await res.json().catch(() => ({}));
          lastStatus = res.status;
          lastError = errData.error?.message || `Status ${res.status}`;
          // If not a 404, don't try other versions
          if (res.status !== 404) {
            break;
          }
        }
      } catch (fetchErr: unknown) {
        lastError = fetchErr instanceof Error ? fetchErr.message : 'Network error';
      }
    }

    // Only attempt dynamic ListModels fallback if the model itself returned 404
    if ((!response || !response.ok) && lastStatus === 404) {
      const availableModels = await this.getAvailableModels(apiKey);
      console.log('[GeminiAdapter] Available models for fallback:', availableModels);

      if (availableModels.length > 0) {
        // Exclude the failed model
        const validAlternatives = availableModels.filter((m) => m !== cleanModel);

        const matchedModel =
          validAlternatives.find((m) => m === 'gemini-4-hydrogen') ||
          validAlternatives.find((m) => m === 'gemini-3.8-flash') ||
          validAlternatives.find((m) => m === 'gemini-flash-latest') ||
          validAlternatives.find((m) => m === 'gemini-3.7-flash') ||
          validAlternatives.find((m) => m.startsWith('gemini-3.')) ||
          validAlternatives.find((m) => m.includes('flash') && !m.includes('2.5') && !m.includes('1.5')) ||
          validAlternatives.find((m) => m.includes('pro') && !m.includes('2.5') && !m.includes('1.5')) ||
          validAlternatives[0];

        if (matchedModel) {
          console.log(`[GeminiAdapter] Attempting fallback to matched model: ${matchedModel}`);
          const fallbackUrls = [
            `https://generativelanguage.googleapis.com/v1beta/models/${matchedModel}:streamGenerateContent?alt=sse&key=${apiKey}`,
            `https://generativelanguage.googleapis.com/v1/models/${matchedModel}:streamGenerateContent?alt=sse&key=${apiKey}`,
          ];

          for (const fallbackUrl of fallbackUrls) {
            try {
              const res = await fetch(fallbackUrl, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
                signal,
              });

              if (res.ok) {
                response = res;
                cleanModel = matchedModel;
                break;
              } else {
                const errData = await res.json().catch(() => ({}));
                lastError = errData.error?.message || lastError;
                console.warn(`[GeminiAdapter] Fallback to ${fallbackUrl} failed:`, errData);
              }
            } catch (err) {
              console.warn(`[GeminiAdapter] Network error during fallback:`, err);
            }
          }
        }

        if ((!response || !response.ok) && !lastError) {
          lastError = `Model "${cleanModel}" is not supported by your API key. Available models: ${availableModels.join(', ')}`;
        }
      }
    }

    if (!response || !response.ok) {
      yield { error: lastError || 'Gemini model request failed', done: true };
      return;
    }

    if (!response.body) {
      yield { error: 'Empty response body from Gemini', done: true };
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
          try {
            const parsed = JSON.parse(dataStr);
            const candidate = parsed.candidates?.[0];
            const parts = candidate?.content?.parts;
            if (parts && parts.length > 0) {
              for (const part of parts) {
                if (part.text) {
                  yield { content: part.text };
                }
              }
            }

            if (parsed.usageMetadata) {
              yield {
                usage: {
                  promptTokens: parsed.usageMetadata.promptTokenCount || 0,
                  completionTokens: parsed.usageMetadata.candidatesTokenCount || 0,
                  totalTokens: parsed.usageMetadata.totalTokenCount || 0,
                },
              };
            }
          } catch {
            // Ignore unparseable chunks
          }
        }
      }
    } finally {
      reader.releaseLock();
    }
  }
}
