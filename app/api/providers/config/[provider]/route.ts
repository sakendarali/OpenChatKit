import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth/session';
import { prisma } from '@/lib/database/prisma';

interface Params {
  params: { provider: string };
}

export async function DELETE(_req: NextRequest, { params }: Params) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await prisma.providerConfig.deleteMany({
      where: {
        userId: user.id,
        provider: params.provider,
      },
    });

    return NextResponse.json({
      success: true,
      message: `API key for ${params.provider} removed.`,
    });
  } catch (error) {
    console.error('Error deleting provider key:', error);
    return NextResponse.json({ error: 'Failed to delete provider key' }, { status: 500 });
  }
}
