/**
 * Resolves a valid numeric database user ID from the active backend session.
 *
 * If the current auth store user already has a numeric ID (normal case), it
 * is returned as-is. If the ID is a placeholder like 'cookie-session' or a
 * UUID (degraded session fallback), one re-fetch of /api/auth/me is attempted
 * so the correct ID can be used without requiring a full re-login.
 *
 * Throws if no valid numeric ID can be obtained (session truly expired).
 */

import type { User } from '@/lib/stores/authStore';
import { useAuthStore } from '@/lib/stores/authStore';

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL ?? 'https://api.medipulse.life';
const NUMERIC_ID = /^\d+$/;

export async function refreshUserIdFromSession(currentUser: User): Promise<User> {
  if (currentUser.id && NUMERIC_ID.test(currentUser.id)) {
    return currentUser;
  }

  // ID is invalid (e.g. 'cookie-session' or UUID) — try to fetch a fresh session.
  const res = await fetch(`${BACKEND_URL}/api/auth/me`, {
    credentials: 'include',
  });

  if (!res.ok) {
    throw new Error(
      'Your session has expired. Please log out and log in again to save your profile.',
    );
  }

  const data = await res.json();
  const backendUser = data?.user;
  const numericId = backendUser?.id?.toString();

  if (!numericId || !NUMERIC_ID.test(numericId)) {
    throw new Error(
      'Your session is incomplete. Please log out and log in again to save your profile.',
    );
  }

  // Patch the store so subsequent saves don't need to re-fetch.
  const refreshed: User = {
    ...currentUser,
    id: numericId,
    name: backendUser.name || currentUser.name,
    email: backendUser.email || currentUser.email,
    role: backendUser.role ?? currentUser.role,
    firstName: backendUser.firstName ?? currentUser.firstName,
    lastName: backendUser.lastName ?? currentUser.lastName,
    avatar: backendUser.avatarUrl ?? currentUser.avatar,
    contactNo: backendUser.contactNo ?? currentUser.contactNo,
  };

  useAuthStore.setState((state) => ({
    user: state.user ? { ...state.user, id: numericId } : state.user,
  }));

  return refreshed;
}
