import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth/session';
import { ChatRequestSchema } from '@/lib/validation/schemas';
import { getProviderAdapter } from '@/lib/ai/providers';
import { resolveApiKey } from '@/lib/ai/keys';
import { formatSSEChunk, getSSEHeaders } from '@/lib/ai/streaming';
import { rateLimit } from '@/lib/security/rate-limit';
import { prisma } from '@/lib/database/prisma';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get('x-forwarded-for') || '127.0.0.1';
    const currentUser = await getCurrentUser();
    const rateLimitKey = currentUser?.id ? `user:${currentUser.id}` : `ip:${ip}`;

    const limitResult = rateLimit(rateLimitKey, 60, 60000);
    if (!limitResult.success) {
      return NextResponse.json(
        { error: 'Rate limit exceeded. Please wait a minute before sending more messages.' },
        { status: 429 }
      );
    }

    const body = await req.json().catch(() => null);
    const parsed = ChatRequestSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const { conversationId, provider, model, messages, systemPrompt, temperature, maxTokens } = parsed.data;

    const directApiKey = req.headers.get('x-user-api-key');
    let apiKey: string;
    try {
      apiKey = await resolveApiKey(provider, currentUser?.id, directApiKey);
    } catch (keyErr: unknown) {
      const msg = keyErr instanceof Error ? keyErr.message : 'API key resolution error';
      return NextResponse.json({ error: msg }, { status: 401 });
    }

    const adapter = getProviderAdapter(provider);

    // If conversation belongs to logged in user, verify ownership and save user message
    let activeConversationId = conversationId;
    const lastUserMessage = messages[messages.length - 1];

    if (currentUser && lastUserMessage && lastUserMessage.role === 'user') {
      try {
        if (activeConversationId) {
          const conv = await prisma.conversation.findUnique({
            where: { id: activeConversationId },
          });
          if (conv && conv.userId === currentUser.id) {
            // Save user message to DB
            await prisma.message.create({
              data: {
                conversationId: activeConversationId,
                role: 'user',
                content: lastUserMessage.content,
              },
            });
            // Update conversation provider/model
            await prisma.conversation.update({
              where: { id: activeConversationId },
              data: { provider, model, updatedAt: new Date() },
            });
          }
        } else {
          // Auto-create conversation
          const title = lastUserMessage.content.slice(0, 40).trim() || 'New Chat';
          const newConv = await prisma.conversation.create({
            data: {
              userId: currentUser.id,
              title,
              provider,
              model,
              systemPrompt,
              messages: {
                create: {
                  role: 'user',
                  content: lastUserMessage.content,
                },
              },
            },
          });
          activeConversationId = newConv.id;
        }
      } catch (dbErr) {
        console.error('Error saving user message to database:', dbErr);
      }
    }

    const abortController = new AbortController();
    req.signal.addEventListener('abort', () => abortController.abort());

    let accumulatedContent = '';
    let finalUsage: { promptTokens?: number; completionTokens?: number; totalTokens?: number } | undefined;

    const stream = new ReadableStream<Uint8Array>({
      async start(controller) {
        try {
          if (activeConversationId) {
            // Send metadata event with the conversationId
            controller.enqueue(formatSSEChunk({ content: '', done: false } as any));
          }

          const generator = adapter.streamChat({
            apiKey,
            model,
            messages,
            systemPrompt,
            temperature,
            maxTokens,
            signal: abortController.signal,
          });

          for await (const chunk of generator) {
            if (chunk.content) {
              accumulatedContent += chunk.content;
            }
            if (chunk.usage) {
              finalUsage = chunk.usage;
            }
            controller.enqueue(formatSSEChunk(chunk));
          }

          controller.enqueue(formatSSEChunk({ done: true }));
          controller.close();

          // Persist assistant response to DB asynchronously if user is authenticated
          if (currentUser && activeConversationId && accumulatedContent.trim().length > 0) {
            try {
              await prisma.message.create({
                data: {
                  conversationId: activeConversationId,
                  role: 'assistant',
                  content: accumulatedContent,
                  promptTokens: finalUsage?.promptTokens ?? null,
                  completionTokens: finalUsage?.completionTokens ?? null,
                  totalTokens: finalUsage?.totalTokens ?? null,
                },
              });
            } catch (saveErr) {
              console.error('Error saving assistant message:', saveErr);
            }
          }
        } catch (err: unknown) {
          const errorMsg = err instanceof Error ? err.message : 'Chat stream error';
          controller.enqueue(formatSSEChunk({ error: errorMsg, done: true }));
          controller.close();
        }
      },
      cancel() {
        abortController.abort();
      },
    });

    return new Response(stream, {
      headers: {
        ...getSSEHeaders(),
        ...(activeConversationId ? { 'X-Conversation-Id': activeConversationId } : {}),
      },
    });
  } catch (err: unknown) {
    console.error('API /api/chat error:', err);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
