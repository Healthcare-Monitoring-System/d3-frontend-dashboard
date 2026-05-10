import { apiFetch } from '@/lib/api/backend/http';
import type { User } from '@/lib/stores/authStore';

type BackendUserProfile = {
  id: string;
  firstName: string;
  lastName: string;
  name: string;
  email: string;
  role: User['role'];
  avatarUrl?: string | null;
  contactNo?: string | null;
  birthDay?: string | null;
  gender?: 'male' | 'female' | null;
  organizationId?: string | null;
  domainId?: string;
};

const NUMERIC_ID = /^\d+$/;

export function isDatabaseUserId(id: string | undefined | null): boolean {
  return !!id && NUMERIC_ID.test(id);
}

function mergeName(firstName?: string, lastName?: string, fallback?: string): string {
  const fullName = `${firstName ?? ''} ${lastName ?? ''}`.trim();
  return fullName || fallback || 'MediPulse User';
}

export async function resolveCurrentUserProfile(currentUser: User): Promise<Partial<User> | null> {
  if (isDatabaseUserId(currentUser.id)) {
    try {
      const profile = await apiFetch<BackendUserProfile>(`/users/${currentUser.id}`);
      return {
        firstName: profile.firstName,
        lastName: profile.lastName,
        name: mergeName(profile.firstName, profile.lastName, currentUser.name),
        email: profile.email,
        avatar: profile.avatarUrl ?? undefined,
        contactNo: profile.contactNo ?? null,
        birthDay: profile.birthDay ?? null,
        gender: profile.gender ?? null,
        organizationId: profile.organizationId ?? undefined,
        domainId: profile.domainId,
      };
    } catch {
      return null;
    }
  }

  return null;
}