import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth/session';
import { prisma } from '@/lib/database/prisma';
import { SaveProviderKeySchema } from '@/lib/validation/schemas';
import { encrypt } from '@/lib/security/encryption';
import { getProviderAdapter } from '@/lib/ai/providers';

export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json().catch(() => ({}));
    const parsed = SaveProviderKeySchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid input', details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const { provider, apiKey } = parsed.data;

    // Test connection first to verify validity before saving
    try {
      const adapter = getProviderAdapter(provider);
      const testResult = await adapter.testConnection(apiKey);
      if (!testResult.success) {
        return NextResponse.json(
          { error: `Validation failed: ${testResult.error || 'Invalid API key'}` },
          { status: 400 }
        );
      }
    } catch (testErr: unknown) {
      const msg = testErr instanceof Error ? testErr.message : 'Error validating key with provider';
      return NextResponse.json({ error: msg }, { status: 400 });
    }

    // Encrypt the API key with AES-256-GCM
    const encryptedApiKey = encrypt(apiKey);

    await prisma.providerConfig.upsert({
      where: {
        userId_provider: {
          userId: user.id,
          provider,
        },
      },
      create: {
        userId: user.id,
        provider,
        encryptedApiKey,
      },
      update: {
        encryptedApiKey,
      },
    });

    return NextResponse.json({
      success: true,
      provider,
      message: `${provider.toUpperCase()} API key saved securely.`,
    });
  } catch (error) {
    console.error('Error saving provider config:', error);
    return NextResponse.json({ error: 'Failed to save provider configuration' }, { status: 500 });
  }
}
