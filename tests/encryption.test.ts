import { describe, it, expect } from 'vitest';
import { encrypt, decrypt, maskApiKey } from '../lib/security/encryption';

describe('AES-256-GCM Encryption Library', () => {
  it('encrypts and decrypts text successfully', () => {
    const original = 'sk-proj-test123456789abcdefghijklmnopqrstuvwxyz';
    const encrypted = encrypt(original);

    expect(encrypted).not.toBe(original);
    expect(encrypted.split(':')).toHaveLength(3); // iv:tag:ciphertext

    const decrypted = decrypt(encrypted);
    expect(decrypted).toBe(original);
  });

  it('produces unique IVs and ciphertexts for identical inputs', () => {
    const input = 'super-secret-api-key';
    const enc1 = encrypt(input);
    const enc2 = encrypt(input);

    expect(enc1).not.toBe(enc2);
    expect(decrypt(enc1)).toBe(input);
    expect(decrypt(enc2)).toBe(input);
  });

  it('throws an error when decrypting tampered data', () => {
    const original = 'sk-ant-test-key-999';
    const encrypted = encrypt(original);
    const parts = encrypted.split(':');
    
    // Tamper with the ciphertext
    const tampered = `${parts[0]}:${parts[1]}:deadbeef${parts[2].slice(8)}`;
    expect(() => decrypt(tampered)).toThrow();
  });

  it('masks API keys securely for user display', () => {
    expect(maskApiKey('sk-1234567890abcdef')).toBe('sk-1••••••••cdef');
    expect(maskApiKey('short')).toBe('••••••••');
    expect(maskApiKey('')).toBe('••••••••');
  });
});
