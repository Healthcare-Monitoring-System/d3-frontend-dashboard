import { describe, it, expect } from 'vitest';
import { mockLogin, mockLogout } from '../mockApi';

describe('mockLogin', () => {
  it('returns user and token for valid doctor credentials', async () => {
    const result = await mockLogin('doctor@test.com', 'password');
    expect(result.user.role).toBe('doctor');
    expect(result.user.email).toBe('doctor@test.com');
    expect(result.token).toContain('mock-jwt-doctor');
  });

  it('returns user and token for valid patient credentials', async () => {
    const result = await mockLogin('patient@test.com', 'password');
    expect(result.user.role).toBe('patient');
    expect(result.user.name).toBe('John Doe');
  });

  it('returns user and token for valid admin credentials', async () => {
    const result = await mockLogin('admin@test.com', 'password');
    expect(result.user.role).toBe('admin');
  });

  it('throws error for invalid email', async () => {
    await expect(mockLogin('wrong@test.com', 'password')).rejects.toThrow(
      'Invalid email or password'
    );
  });

  it('throws error for wrong password', async () => {
    await expect(mockLogin('doctor@test.com', 'wrong')).rejects.toThrow(
      'Invalid email or password'
    );
  });

  it('is case-insensitive for email', async () => {
    const result = await mockLogin('Doctor@Test.Com', 'password');
    expect(result.user.role).toBe('doctor');
  });
});

describe('mockLogout', () => {
  it('resolves without error', async () => {
    await expect(mockLogout()).resolves.toBeUndefined();
  });
});
