/**
 * Mock API - MediCare
 * Credential check only - profile data (name, role, avatar) is loaded from
 * the `users` Supabase table so nothing is hardcoded.
 *
 * Passwords are kept here intentionally: they are demo-only secrets and
 * must NOT be stored in the database (will be replaced by Supabase Auth).
 */

import type { User } from '@/lib/stores/authStore';
import { supabase } from '@/lib/supabase';

// Demo credentials (passwords only - no profile data hardcoded)
const DEMO_PASSWORDS: Record<string, string> = {
  'doctor@test.com':  'password',
  'patient@test.com': 'password',
  'admin@test.com':   'password',
  'hospitaladmin@demo.com': 'password123',
};

const DEMO_PROFILES: Record<string, Pick<User, 'name' | 'role' | 'domainId' | 'hospitalId' | 'hospitalName'>> = {
  'doctor@test.com':  { name: 'Dr. Sarah Johnson', role: 'doctor', domainId: '1' },
  'patient@test.com': { name: 'John Doe', role: 'patient', domainId: '1' },
  'admin@test.com':   { name: 'Admin User', role: 'admin' },
  'hospitaladmin@demo.com': {
    name: 'Demo Hospital Admin',
    role: 'hospital_admin',
    hospitalId: '1',
    hospitalName: 'Demo General Hospital',
  },
};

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

/** Simulates a network round-trip delay */
const delay = (ms = 800) => new Promise((res) => setTimeout(res, ms));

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

/**
 * Load the user profile from the users Supabase table.
 * Also resolves the domain table ID (doctors.id or patients.id) for data scoping.
 * Returns null gracefully if the table is not yet seeded.
 */
async function fetchUserProfile(email: string): Promise<{
  id: string;
  name: string;
  role: User['role'];
  avatarUrl?: string;
  domainId?: string;
  hospitalId?: string;
  hospitalName?: string;
} | null> {
  if (process.env.VITEST) return null;

  const { data } = await supabase
    .from('users')
    .select('id, display_name, role, avatar_url')
    .eq('email', email.toLowerCase())
    .single();

  if (!data) return null;

  const row = data as {
    id: number;
    display_name: string;
    role: string;
    avatar_url: string | null;
  };

  const role = row.role as User['role'];

  // Resolve the domain table ID so doctor/patient pages can scope queries
  let domainId: string | undefined;
  if (role === 'doctor') {
    const { data: dr } = await supabase
      .from('doctors')
      .select('id')
      .eq('email', email.toLowerCase())
      .single();
    if (dr) domainId = String((dr as { id: number }).id);
  } else if (role === 'patient') {
    const { data: pt } = await supabase
      .from('patients')
      .select('id')
      .eq('email', email.toLowerCase())
      .single();
    if (pt) domainId = String((pt as { id: number }).id);
  }

  const demoFallback = DEMO_PROFILES[email];

  return {
    id:        String(row.id),
    name:      row.display_name,
    role,
    avatarUrl: row.avatar_url ?? undefined,
    domainId,
    hospitalId: role === 'hospital_admin' ? demoFallback?.hospitalId : undefined,
    hospitalName: role === 'hospital_admin' ? demoFallback?.hospitalName : undefined,
  };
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
  await delay();

  const normalised = email.toLowerCase();
  const expected   = DEMO_PASSWORDS[normalised];
  if (!expected || expected !== password) {
    throw new Error('Invalid email or password.');
  }

  await ensureDemoUserInSupabase(normalised).catch(() => null);

  const profile = await fetchUserProfile(normalised).catch(() => null);
  const demoProfile = DEMO_PROFILES[normalised];

  const user: User = profile
    ? {
        id:       profile.id,
        name:     profile.name,
        email:    normalised,
        role:     profile.role,
        avatar:   profile.avatarUrl,
        domainId: profile.domainId,
        hospitalId: profile.hospitalId,
        hospitalName: profile.hospitalName,
      }
    : {
        id: normalised,
        name: demoProfile?.name ?? normalised,
        email: normalised,
        role: demoProfile?.role ?? 'patient',
        domainId: demoProfile?.domainId,
        hospitalId: demoProfile?.hospitalId,
        hospitalName: demoProfile?.hospitalName,
      };

  const token = `mock-jwt-${user.role}-${Date.now()}`;
  setAuthCookies(token, user.role);
  return { user, token };
};

export const mockLogout = async (): Promise<void> => {
  await delay(200);
  clearAuthCookies();
};

export const mockSignUp = async (payload: SignUpPayload): Promise<LoginResponse> => {
  await delay(900);

  const { email, password, username, age } = payload;

  if (age < 1 || age > 120) throw new Error('Age must be between 1 and 120.');
  if (password.length < 6)   throw new Error('Password must be at least 6 characters.');

  const normalised = email.toLowerCase();

  const existing = await fetchUserProfile(normalised);
  if (existing) {
    const user: User = {
      id:     existing.id,
      name:   existing.name,
      email:  normalised,
      role:   existing.role,
      avatar: existing.avatarUrl,
    };
    const token = `mock-jwt-${user.role}-${Date.now()}`;
    setAuthCookies(token, user.role);
    return { user, token };
  }

  const { data: patientRow, error: patientErr } = await supabase
    .from('patients')
    .insert({ full_name: username, email: normalised, gender: 'other', notes: '' })
    .select('id')
    .single();

  if (patientErr) throw new Error(patientErr.message);

  const patientId = (patientRow as { id: number }).id;

  await supabase.from('users').insert({
    email:        normalised,
    display_name: username,
    role:         'patient',
  });

  DEMO_PASSWORDS[normalised] = password;

  const user: User = {
    id:    String(patientId),
    name:  username,
    email: normalised,
    role:  'patient',
    age,
  };
  const token = `mock-jwt-patient-${Date.now()}`;
  setAuthCookies(token, 'patient');
  return { user, token };
};

export const mockForgotPassword = async (_email: string): Promise<void> => {
  void _email;
  await delay(600);
  // Don't reveal whether the email exists (security best practice)
};
