import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth/session';
import { TestProviderKeySchema } from '@/lib/validation/schemas';
import { getProviderAdapter } from '@/lib/ai/providers';
import { resolveApiKey } from '@/lib/ai/keys';

export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    const body = await req.json().catch(() => ({}));
    const parsed = TestProviderKeySchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid input', details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const { provider, apiKey: explicitKey } = parsed.data;

    let keyToTest = explicitKey;
    if (!keyToTest) {
      try {
        keyToTest = await resolveApiKey(provider, user?.id);
      } catch (keyErr: unknown) {
        const msg = keyErr instanceof Error ? keyErr.message : 'No key available to test';
        return NextResponse.json({ success: false, error: msg }, { status: 400 });
      }
    }

    const adapter = getProviderAdapter(provider);
    const result = await adapter.testConnection(keyToTest);

    return NextResponse.json(result);
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Failed to test provider connection';
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}
