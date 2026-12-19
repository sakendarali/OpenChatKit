import { ProviderId } from '@/types';
import { prisma } from '@/lib/database/prisma';
import { decrypt } from '@/lib/security/encryption';

const ENV_KEY_MAP: Record<ProviderId, string> = {
  openai: 'OPENAI_API_KEY',
  gemini: 'GOOGLE_GENERATIVE_AI_API_KEY',
  anthropic: 'ANTHROPIC_API_KEY',
  openrouter: 'OPENROUTER_API_KEY',
};

/**
 * Resolves the API key for a provider:
 * 1. User's personal encrypted key in database (if authenticated userId is provided)
 * 2. Client-provided header `x-user-api-key` (for guest mode or direct test)
 * 3. Server environment variable fallback (if configured by self-hoster)
 */
export async function resolveApiKey(
  provider: ProviderId,
  userId?: string | null,
  directApiKey?: string | null
): Promise<string> {
  // 1. Direct API key passed in request (e.g. guest mode header)
  if (directApiKey && directApiKey.trim().length > 0) {
    return directApiKey.trim();
  }

  // 2. Database stored encrypted key for authenticated user
  if (userId) {
    try {
      const config = await prisma.providerConfig.findUnique({
        where: {
          userId_provider: {
            userId,
            provider,
          },
        },
      });

      if (config && config.encryptedApiKey) {
        return decrypt(config.encryptedApiKey);
      }
    } catch {
      // Prisma error or DB offline
    }
  }

  // 3. Fallback to server environment variable
  const envVarName = ENV_KEY_MAP[provider];
  const envKey = process.env[envVarName];
  if (envKey && envKey.trim().length > 0) {
    return envKey.trim();
  }

  throw new Error(
    `No API key configured for ${provider.toUpperCase()}. Please configure your API key in Settings.`
  );
}
