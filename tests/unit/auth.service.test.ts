/**
 * Unit tests for auth utilities: password hashing and JWT tokens
 * These tests do NOT require a database connection.
 */
import { hashPassword, verifyPassword } from '../../src/utils/hash.util';
import { signAccessToken, signRefreshToken, verifyAccessToken, verifyRefreshToken } from '../../src/utils/jwt.util';

// Set env vars before importing modules that use them
process.env.JWT_SECRET = 'test-jwt-secret-unit';
process.env.JWT_REFRESH_SECRET = 'test-refresh-secret-unit';
process.env.JWT_EXPIRES_IN = '15m';
process.env.JWT_REFRESH_EXPIRES_IN = '7d';
process.env.DATABASE_URL = 'postgresql://postgres:password@localhost:5432/blood_bank_test';
process.env.NODE_ENV = 'test';

describe('Hash Utilities', () => {
  it('should hash a password successfully', async () => {
    const password = 'MyPassword1';
    const hash = await hashPassword(password);
    expect(hash).not.toBe(password);
    expect(hash.length).toBeGreaterThan(20);
  });

  it('should verify correct password against hash', async () => {
    const password = 'MyPassword1';
    const hash = await hashPassword(password);
    const result = await verifyPassword(password, hash);
    expect(result).toBe(true);
  });

  it('should reject incorrect password against hash', async () => {
    const hash = await hashPassword('CorrectPassword1');
    const result = await verifyPassword('WrongPassword1', hash);
    expect(result).toBe(false);
  });

  it('should produce different hashes for same password (salt)', async () => {
    const password = 'MyPassword1';
    const hash1 = await hashPassword(password);
    const hash2 = await hashPassword(password);
    expect(hash1).not.toBe(hash2);
  });
});

describe('JWT Utilities', () => {
  const userId = 'user-123';
  const role = 'DONOR';

  it('should create a valid access token', () => {
    const token = signAccessToken(userId, role);
    expect(typeof token).toBe('string');
    expect(token.split('.').length).toBe(3); // JWT has 3 parts
  });

  it('should verify a valid access token and return correct payload', () => {
    const token = signAccessToken(userId, role);
    const payload = verifyAccessToken(token);
    expect(payload.userId).toBe(userId);
    expect(payload.role).toBe(role);
    expect(payload.type).toBe('access');
  });

  it('should create a valid refresh token', () => {
    const token = signRefreshToken(userId, role);
    const payload = verifyRefreshToken(token);
    expect(payload.userId).toBe(userId);
    expect(payload.role).toBe(role);
    expect(payload.type).toBe('refresh');
  });

  it('should throw on invalid access token', () => {
    expect(() => verifyAccessToken('invalid.token.here')).toThrow();
  });

  it('should throw on tampered access token', () => {
    const token = signAccessToken(userId, role);
    const tampered = token.slice(0, -5) + 'XXXXX';
    expect(() => verifyAccessToken(tampered)).toThrow();
  });

  it('should not verify access token with refresh secret', () => {
    const accessToken = signAccessToken(userId, role);
    expect(() => verifyRefreshToken(accessToken)).toThrow();
  });
});
