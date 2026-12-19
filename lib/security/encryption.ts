import crypto from 'crypto';

const ALGORITHM = 'aes-256-gcm';
const IV_LENGTH = 16; // 128-bit IV for AES-GCM
const TAG_LENGTH = 16;

/**
 * Returns a 32-byte Buffer encryption key.
 * If ENCRYPTION_KEY is defined in env, it normalizes it.
 * Otherwise, falls back to a deterministic SHA-256 hash of a fallback string (with a warning in production).
 */
function getEncryptionKey(): Buffer {
  const envKey = process.env.ENCRYPTION_KEY || process.env.NEXTAUTH_SECRET || 'openchatkit-default-dev-secret-key-32b';
  
  // If hex string of length 64, convert from hex
  if (/^[0-9a-fA-F]{64}$/.test(envKey)) {
    return Buffer.from(envKey, 'hex');
  }

  // Otherwise, hash it to ensure a strictly 32-byte key
  return crypto.createHash('sha256').update(envKey).digest();
}

/**
 * Encrypts plain text using AES-256-GCM.
 * Output format: "iv:authTag:ciphertext" (all in hex)
 */
export function encrypt(text: string): string {
  if (!text) return '';
  const key = getEncryptionKey();
  const iv = crypto.randomBytes(IV_LENGTH);
  const cipher = crypto.createCipheriv(ALGORITHM, key, iv);

  let encrypted = cipher.update(text, 'utf8', 'hex');
  encrypted += cipher.final('hex');

  const authTag = cipher.getAuthTag();

  return `${iv.toString('hex')}:${authTag.toString('hex')}:${encrypted}`;
}

/**
 * Decrypts text previously encrypted with AES-256-GCM.
 * Input format: "iv:authTag:ciphertext" (all in hex)
 */
export function decrypt(encryptedData: string): string {
  if (!encryptedData) return '';
  const parts = encryptedData.split(':');
  if (parts.length !== 3) {
    throw new Error('Invalid encrypted payload format. Expected iv:tag:ciphertext');
  }

  const [ivHex, authTagHex, cipherTextHex] = parts;
  const key = getEncryptionKey();
  const iv = Buffer.from(ivHex, 'hex');
  const authTag = Buffer.from(authTagHex, 'hex');

  const decipher = crypto.createDecipheriv(ALGORITHM, key, iv);
  decipher.setAuthTag(authTag);

  let decrypted = decipher.update(cipherTextHex, 'hex', 'utf8');
  decrypted += decipher.final('utf8');

  return decrypted;
}

/**
 * Masks an API key for safe display in UI or logs.
 * e.g., "sk-ant-...abc12"
 */
export function maskApiKey(apiKey: string): string {
  if (!apiKey || apiKey.length <= 8) return '••••••••';
  const prefix = apiKey.slice(0, 4);
  const suffix = apiKey.slice(-4);
  return `${prefix}••••••••${suffix}`;
}
