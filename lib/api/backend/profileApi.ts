import { apiFetch } from './http';

const NUMERIC_ID = /^\d+$/;

export interface ProfileUpdatePayload {
  firstName?: string;
  lastName?:  string;
  avatarUrl?: string | null;
  contactNo?: string;
}

export interface UserProfile {
  id: string;
  name: string;
  firstName: string;
  lastName: string;
  email: string;
  role: string;
  avatarUrl?: string;
  contactNo?: string;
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

/**
 * Update the current user's profile
 * @param userId - User ID
 * @param payload - Profile fields to update
 * @throws Error if user session is invalid
 */
export async function updateProfile(
  userId: string,
  payload: ProfileUpdatePayload,
): Promise<void> {
  if (!userId || !NUMERIC_ID.test(userId)) {
    throw new Error('Your session is incomplete. Please log out and log in again to save your profile.');
  }
  try {
    await apiFetch(`/users/${userId}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  } catch (err) {
    console.error(`Failed to update profile for user ${userId}:`, err);
    throw err;
  }
}

/**
 * Get a user's profile
 * @param userId - User ID
 * @returns User profile
 */
export async function getProfile(userId: string): Promise<UserProfile> {
  try {
    return await apiFetch<UserProfile>(`/users/${userId}`);
  } catch (err) {
    console.error(`Failed to fetch profile for user ${userId}:`, err);
    throw err;
  }
}

/**
 * Create a new user (admin only)
 * @param payload - User creation data
 * @returns Created user
 */
export async function createUser(payload: CreateUserPayload): Promise<CreatedUser> {
  try {
    return await apiFetch<CreatedUser>('/admin/users', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  } catch (err) {
    console.error('Failed to create user:', err);
    throw err;
  }
}

/**
 * Delete a user (admin only)
 * @param userId - User ID
 */
export async function deleteUser(userId: string): Promise<void> {
  try {
    await apiFetch(`/users/${userId}`, { method: 'DELETE' });
  } catch (err) {
    console.error(`Failed to delete user ${userId}:`, err);
    throw err;
  }
}

/**
 * List all users (admin only)
 * @returns Array of users
 */
export async function listUsers(): Promise<UserProfile[]> {
  try {
    return await apiFetch<UserProfile[]>('/admin/users');
  } catch (err) {
    console.error('Failed to list users:', err);
    throw err;
  }
}
