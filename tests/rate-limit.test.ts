import { describe, it, expect } from 'vitest';
import { rateLimit } from '../lib/security/rate-limit';

describe('Rate Limiter', () => {
  it('allows requests within the limit', () => {
    const key = `test-user-${Date.now()}`;
    const res1 = rateLimit(key, 5, 10000);
    expect(res1.success).toBe(true);
    expect(res1.remaining).toBe(4);

    const res2 = rateLimit(key, 5, 10000);
    expect(res2.success).toBe(true);
    expect(res2.remaining).toBe(3);
  });

  it('blocks requests exceeding the limit', () => {
    const key = `test-block-${Date.now()}`;
    for (let i = 0; i < 3; i++) {
      expect(rateLimit(key, 3, 10000).success).toBe(true);
    }
    const blocked = rateLimit(key, 3, 10000);
    expect(blocked.success).toBe(false);
    expect(blocked.remaining).toBe(0);
  });
});
