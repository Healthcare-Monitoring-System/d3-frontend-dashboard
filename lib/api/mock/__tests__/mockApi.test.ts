import { beforeEach, describe, it, expect, vi } from 'vitest';
import { mockLogin, mockLogout } from '../mockApi';

const fetchMock = vi.fn();

function jsonResponse(body: unknown, status = 200): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
  } as Response;
}

function loginPayload(role: 'doctor' | 'patient' | 'admin', email: string, name: string) {
  return {
    user: {
      id: `${role}-1`,
      name,
      email,
      role,
    },
    token: `backend-token-${role}`,
  };
}

beforeEach(() => {
  fetchMock.mockReset();
  vi.stubGlobal('fetch', fetchMock);
});

describe('mockLogin', () => {
  it('returns user and token for valid doctor credentials', async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse(loginPayload('doctor', 'doctor@test.com', 'Doctor User')));

    const result = await mockLogin('doctor@test.com', 'password');
    expect(result.user.role).toBe('doctor');
    expect(result.user.email).toBe('doctor@test.com');
    expect(result.token).toBe('backend-token-doctor');
  });

  it('returns user and token for valid patient credentials', async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse(loginPayload('patient', 'patient@test.com', 'John Doe')));

    const result = await mockLogin('patient@test.com', 'password');
    expect(result.user.role).toBe('patient');
    expect(result.user.name).toBe('John Doe');
  });

  it('returns user and token for valid admin credentials', async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse(loginPayload('admin', 'admin@test.com', 'Admin User')));

    const result = await mockLogin('admin@test.com', 'password');
    expect(result.user.role).toBe('admin');
  });

  it('throws error for invalid email', async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse({ message: 'Invalid email or password' }, 401));

    await expect(mockLogin('wrong@test.com', 'password')).rejects.toThrow(
      'Invalid email or password'
    );
  });

  it('throws error for wrong password', async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse({ message: 'Invalid email or password' }, 401));

    await expect(mockLogin('doctor@test.com', 'wrong')).rejects.toThrow(
      'Invalid email or password'
    );
  });

  it('is case-insensitive for email', async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse(loginPayload('doctor', 'doctor@test.com', 'Doctor User')));

    const result = await mockLogin('Doctor@Test.Com', 'password');
    expect(result.user.role).toBe('doctor');
    expect(fetchMock).toHaveBeenCalledWith(
      expect.any(String),
      expect.objectContaining({
        body: JSON.stringify({ email: 'doctor@test.com', password: 'password' }),
      }),
    );
  });
});

describe('mockLogout', () => {
  it('resolves without error', async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse({}));

    await expect(mockLogout()).resolves.toBeUndefined();
  });
});
