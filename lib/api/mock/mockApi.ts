/**
 * Mock API - MediCare
 * Simulates server responses for auth and data operations.
 * Cookies are set so middleware can read role/token.
 */

import type { User } from '@/lib/stores/authStore';

const MOCK_USERS: Record<string, User & { password: string }> = {
  'doctor@test.com': {
    id: 'D001',
    name: 'Dr. Sarah Johnson',
    email: 'doctor@test.com',
    role: 'doctor',
    specialization: 'Cardiology',
    password: 'password',
  },
  'patient@test.com': {
    id: 'P001',
    name: 'John Doe',
    email: 'patient@test.com',
    role: 'patient',
    condition: 'Cardiac Monitoring',
    password: 'password',
  },
  'admin@test.com': {
    id: 'A001',
    name: 'Admin User',
    email: 'admin@test.com',
    role: 'admin',
    password: 'password',
  },
};

export interface LoginResponse {
  user: User;
  token: string;
}

/** Simulates a network round-trip delay  */
const delay = (ms = 800) => new Promise((res) => setTimeout(res, ms));

export const mockLogin = async (
  email: string,
  password: string
): Promise<LoginResponse> => {
  await delay();

  const found = MOCK_USERS[email.toLowerCase()];
  if (!found || found.password !== password) {
    throw new Error('Invalid email or password. Use password: "password"');
  }

  const { password: _pw, ...user } = found;
  const token = `mock-jwt-${user.role}-${Date.now()}`;

  // Set cookies so Next.js middleware can read them server-side
  if (typeof document !== 'undefined') {
    document.cookie = `auth-token=${token}; path=/; max-age=86400; SameSite=Lax`;
    document.cookie = `auth-role=${user.role}; path=/; max-age=86400; SameSite=Lax`;
  }

  return { user, token };
};

export const mockLogout = async (): Promise<void> => {
  await delay(200);
  if (typeof document !== 'undefined') {
    document.cookie = 'auth-token=; path=/; max-age=0';
    document.cookie = 'auth-role=; path=/; max-age=0';
  }
};

export interface SignUpPayload {
  email: string;
  password: string;
  username: string;
  age: number;
}

/**
 * Simulates POST /api/auth/register
 * In demo mode, creates a temporary patient account with the supplied details.
 * Real implementation: replace body with fetch('/api/auth/register', { method: 'POST', body: JSON.stringify(payload) })
 */
export const mockSignUp = async (payload: SignUpPayload): Promise<LoginResponse> => {
  await delay(900);

  const { email, password, username, age } = payload;

  if (age < 1 || age > 120) {
    throw new Error('Age must be between 1 and 120.');
  }

  // Reuse an existing demo account if the email matches (demo convenience)
  const existing = MOCK_USERS[email.toLowerCase()];
  if (existing && existing.password === password) {
    const { password: _pw, ...user } = existing;
    const token = `mock-jwt-${user.role}-${Date.now()}`;
    if (typeof document !== 'undefined') {
      document.cookie = `auth-token=${token}; path=/; max-age=86400; SameSite=Lax`;
      document.cookie = `auth-role=${user.role}; path=/; max-age=86400; SameSite=Lax`;
    }
    return { user: { ...user, username, age }, token };
  }

  // Otherwise simulate creating a new patient account
  const newUser: User = {
    id: `P-${Date.now()}`,
    name: username,
    email: email.toLowerCase(),
    role: 'patient',
    username,
    age,
  };
  const token = `mock-jwt-patient-${Date.now()}`;
  if (typeof document !== 'undefined') {
    document.cookie = `auth-token=${token}; path=/; max-age=86400; SameSite=Lax`;
    document.cookie = `auth-role=patient; path=/; max-age=86400; SameSite=Lax`;
  }
  return { user: newUser, token };
};

export const mockForgotPassword = async (email: string): Promise<void> => {
  await delay(600);
  const found = MOCK_USERS[email.toLowerCase()];
  if (!found) {
    // Don't reveal whether email exists (security best practice)
    return;
  }
  // In production this would send an email; mock just resolves
};

/**
 * Payload for PATCH /api/users/:id
 * In production: send as multipart/form-data (avatar file) or JSON (base64 data URL).
 * Fields are optional — only provided fields are updated.
 */
export interface UpdateProfilePayload {
  name?: string;
  email?: string;
  /** Base64 data URL (e.g. "data:image/jpeg;base64,...") or null to remove the photo */
  avatar?: string | null;
}

/**
 * Simulates PATCH /api/users/:id
 * Updates the in-memory user record and returns the updated user.
 * Real implementation: replace with fetch('/api/users/:id', { method: 'PATCH', body: ... })
 */
export const mockUpdateProfile = async (
  userId: string,
  payload: UpdateProfilePayload
): Promise<User> => {
  await delay(600);

  const entry = Object.values(MOCK_USERS).find((u) => u.id === userId);
  if (!entry) throw new Error('User not found');

  if (payload.name !== undefined) entry.name = payload.name;
  if (payload.email !== undefined) entry.email = payload.email;
  if (payload.avatar !== undefined) {
    entry.avatar = payload.avatar ?? undefined;
  }

  const { password: _pw, ...user } = entry;
  return user;
};
