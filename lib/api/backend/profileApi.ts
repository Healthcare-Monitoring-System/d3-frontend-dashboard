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

export interface CreateUserPayload {
  firstName: string;
  lastName: string;
  email: string;
  password?: string;
  role: 'doctor' | 'patient' | 'admin' | 'h_admin';
  condition?: string;
  specialization?: string;
  organizationId?: string;
}

export interface CreatedUser {
  id: string;
  name: string;
  firstName: string;
  lastName: string;
  email: string;
  role: string;
  domainId?: string;
}

export async function createUser(payload: CreateUserPayload): Promise<CreatedUser> {
  return apiFetch<CreatedUser>('/admin/users', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function deleteUser(userId: string): Promise<void> {
  await apiFetch(`/users/${userId}`, { method: 'DELETE' });
}
