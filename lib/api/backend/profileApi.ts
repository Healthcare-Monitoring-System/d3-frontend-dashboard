import { apiFetch } from './http';

export interface ProfileUpdatePayload {
  firstName?: string;
  lastName?:  string;
  avatarUrl?: string | null;
  contactNo?: string;
}

export async function updateProfile(
  userId: string,
  payload: ProfileUpdatePayload,
): Promise<void> {
  await apiFetch(`/users/${userId}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}
