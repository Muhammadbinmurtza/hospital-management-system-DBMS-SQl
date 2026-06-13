import { describe, it, expect } from 'vitest';
import { authenticateUser, validateToken } from '../src/lib/auth/auth';

describe('auth module', () => {
  it('authenticates valid user and issues token', async () => {
    const res = await authenticateUser('admin@hms.com', 'admin123');
    expect(res.success).toBe(true);
    if (res.success) {
      const payload = await validateToken(res.token);
      expect(payload).toBeTruthy();
      expect(payload?.role).toBe('admin');
      expect(payload?.email).toBe('admin@hms.com');
    }
  });

  it('rejects invalid credentials', async () => {
    const res = await authenticateUser('admin@hms.com', 'wrong');
    expect(res.success).toBe(false);
  });

  it('rejects unknown user', async () => {
    const res = await authenticateUser('noone@example.com', 'x');
    expect(res.success).toBe(false);
  });
});
