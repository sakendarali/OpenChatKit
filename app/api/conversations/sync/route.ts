import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth/session';
import { prisma } from '@/lib/database/prisma';
import { z } from 'zod';

const SyncSchema = z.object({
  conversations: z.array(
    z.object({
      title: z.string(),
      provider: z.string(),
      model: z.string(),
      systemPrompt: z.string().optional().nullable(),
      messages: z.array(
        z.object({
          role: z.enum(['user', 'assistant', 'system']),
          content: z.string(),
          createdAt: z.string().optional(),
        })
      ),
    })
  ),
});

export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json().catch(() => ({}));
    const parsed = SyncSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid input', details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const imported = [];
    for (const c of parsed.data.conversations) {
      const created = await prisma.conversation.create({
        data: {
          userId: user.id,
          title: c.title,
          provider: c.provider,
          model: c.model,
          systemPrompt: c.systemPrompt,
          messages: {
            create: c.messages.map((m) => ({
              role: m.role,
              content: m.content,
              createdAt: m.createdAt ? new Date(m.createdAt) : new Date(),
            })),
          },
        },
      });
      imported.push(created.id);
    }

    return NextResponse.json({
      success: true,
      importedCount: imported.length,
      conversationIds: imported,
    });
  } catch (error) {
    console.error('Error syncing guest conversations:', error);
    return NextResponse.json({ error: 'Failed to sync conversations' }, { status: 500 });
  }
}
