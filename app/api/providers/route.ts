import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth/session';
import { DEMO_USER } from '@/lib/auth/demo';
import { getAllProviders } from '@/lib/ai/registry';
import { prisma } from '@/lib/database/prisma';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const user = await getCurrentUser();
    const providers = getAllProviders();

    let configuredMap: Record<string, boolean> = {};

    if (user && user.id !== DEMO_USER.id) {
      const configs = await prisma.providerConfig.findMany({
        where: { userId: user.id },
        select: { provider: true },
      });
      for (const c of configs) {
        configuredMap[c.provider] = true;
      }
    }

    // Also check server-level environment fallback keys
    const envConfigured: Record<string, boolean> = {
      openai: Boolean(process.env.OPENAI_API_KEY),
      gemini: Boolean(process.env.GOOGLE_GENERATIVE_AI_API_KEY),
      anthropic: Boolean(process.env.ANTHROPIC_API_KEY),
      openrouter: Boolean(process.env.OPENROUTER_API_KEY),
    };

    const response = providers.map((p) => ({
      ...p,
      hasKey: Boolean(configuredMap[p.id] || envConfigured[p.id]),
      isUserKey: Boolean(configuredMap[p.id]),
      isServerKey: Boolean(envConfigured[p.id]),
    }));

    return NextResponse.json(response);
  } catch (error) {
    console.error('Error fetching providers:', error);
    return NextResponse.json({ error: 'Failed to fetch providers' }, { status: 500 });
  }
}
