/**
 * Mock API - D3 Healthcare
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

export const mockForgotPassword = async (email: string): Promise<void> => {
  await delay(600);
  const found = MOCK_USERS[email.toLowerCase()];
  if (!found) {
    // Don't reveal whether email exists (security best practice)
    return;
  }
  // In production this would send an email; mock just resolves
};
