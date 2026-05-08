/**
 * Mock API - MediPulse
 * Auth is mock (Keycloak will replace this later).
 * Profile data is now loaded from the backend REST API, not directly from Supabase.
 */

import type { User } from '@/lib/stores/authStore';
import { apiFetch } from '@/lib/api/backend/http';

export interface LoginResponse {
  user: User;
  token: string;
}

export interface SignUpPayload {
  email: string;
  password: string;
  username: string;
  age: number;
}

export interface UpdateProfilePayload {
  name?: string;
  email?: string;
  avatar?: string | null;
}

function setAuthCookies(token: string, role: string) {
  if (typeof document === 'undefined') return;
  document.cookie = `auth-token=${token}; path=/; max-age=86400; SameSite=Lax`;
  document.cookie = `auth-role=${role}; path=/; max-age=86400; SameSite=Lax`;
}

function clearAuthCookies() {
  if (typeof document === 'undefined') return;
  document.cookie = 'auth-token=; path=/; max-age=0';
  document.cookie = 'auth-role=; path=/; max-age=0';
}

interface BackendLoginResponse {
  user: {
    id: string;
    name: string;
    firstName?: string;
    lastName?: string;
    email: string;
    role: User['role'];
    avatar?: string;
    domainId?: string;
    organizationId?: string;
    contactNo?: string | null;
    birthDay?: string | null;
    gender?: 'male' | 'female' | null;
  };
  token: string;
}

async function ensureDemoUserInSupabase(email: string) {
  if (process.env.VITEST) return;
  const profile = DEMO_PROFILES[email];
  if (!profile) return;

  await supabase
    .from('users')
    .upsert(
      {
        email,
        display_name: profile.name,
        role: profile.role,
      },
      { onConflict: 'email' }
    );
}

export const mockLogin = async (
  email: string,
  password: string,
): Promise<LoginResponse> => {
  const resp = await apiFetch<BackendLoginResponse>('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email: email.toLowerCase(), password }),
  });

  setAuthCookies(resp.token, resp.user.role);
  return { user: resp.user, token: resp.token };
};

export const mockLogout = async (): Promise<void> => {
  await apiFetch('/auth/logout', { method: 'POST' }).catch(() => { /* non-fatal */ });
  clearAuthCookies();
};

export const mockSignUp = async (payload: SignUpPayload): Promise<LoginResponse> => {
  const { email, password, username, age } = payload;

  if (age < 1 || age > 120) throw new Error('Age must be between 1 and 120.');
  if (password.length < 6)   throw new Error('Password must be at least 6 characters.');

  // Sign-up creates a patient account via the backend
  const resp = await apiFetch<BackendLoginResponse>('/auth/register', {
    method: 'POST',
    body: JSON.stringify({
      email:    email.toLowerCase(),
      password,
      username,
      age,
    }),
  });

  setAuthCookies(resp.token, resp.user.role);
  return { user: resp.user, token: resp.token };
};

export const mockForgotPassword = async (_email: string): Promise<void> => {
  void _email;
  // Don't reveal whether the email exists (security best practice)
};
