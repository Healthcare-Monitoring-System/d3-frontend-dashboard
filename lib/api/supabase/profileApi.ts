import { supabase } from '@/lib/supabase';
import type { User } from '@/lib/stores/authStore';

export interface UpdateProfilePayload {
  name?: string;
  email?: string;
  /** Base64 data URL, existing URL, or null to remove */
  avatar?: string | null;
}

// ── Avatar upload ──────────────────────────────────────────────────────────

/**
 * Upload a base64 data-URL to Supabase Storage bucket "avatars".
 * If the value is already a plain URL (not data:...), return it unchanged.
 */
async function uploadAvatar(userEmail: string, avatar: string): Promise<string> {
  if (!avatar.startsWith('data:')) return avatar;

  const [header, base64] = avatar.split(',');
  const mime = header.match(/data:(.*);base64/)?.[1] ?? 'image/jpeg';
  const ext  = mime.split('/')[1]?.replace('jpeg', 'jpg') ?? 'jpg';
  // Email slug = stable filename; upsert overwrites previous photo
  const slug = userEmail.replace(/[^a-z0-9]/gi, '_').toLowerCase();
  const path = `${slug}.${ext}`;

  const bytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
  const { error } = await supabase.storage
    .from('avatars')
    .upload(path, bytes, { contentType: mime, upsert: true });

  if (error) throw new Error(`Avatar upload failed: ${error.message}`);

  return supabase.storage.from('avatars').getPublicUrl(path).data.publicUrl;
}

// ── Public API ─────────────────────────────────────────────────────────────

/**
 * Update the current user profile in the `users` table.
 * Works for every role (doctor / patient / admin) — no role branching needed
 * because `users` is the single source of truth for identity + avatar.
 *
 * Matched by email (UNIQUE) so it works even during mock-auth where the
 * auth-store id may not match the DB bigint id.
 */
export async function updateProfile(
  user: User,
  payload: UpdateProfilePayload,
): Promise<User> {
  const updates: Record<string, unknown> = {
    updated_at: new Date().toISOString(),
  };

  if (payload.name  !== undefined) updates.display_name = payload.name;
  if (payload.email !== undefined) updates.email        = payload.email;

  let newAvatar = user.avatar;
  if (payload.avatar === null) {
    updates.avatar_url = null;
    newAvatar = undefined;
  } else if (payload.avatar !== undefined) {
    const url = await uploadAvatar(user.email, payload.avatar);
    updates.avatar_url = url;
    newAvatar = url;
  }

  const { error } = await supabase
    .from('users')
    .update(updates)
    .eq('email', user.email);

  if (error) throw new Error(error.message);

  return {
    ...user,
    name:   payload.name  ?? user.name,
    email:  payload.email ?? user.email,
    avatar: newAvatar,
  };
}

/**
 * Fetch a user row by email — useful after login to hydrate avatar in auth store.
 */
export async function fetchUserByEmail(
  email: string,
): Promise<{ avatarUrl: string | null; displayName: string | null }> {
  const { data } = await supabase
    .from('users')
    .select('avatar_url, display_name')
    .eq('email', email)
    .single();

  const row = data as { avatar_url: string | null; display_name: string | null } | null;
  return { avatarUrl: row?.avatar_url ?? null, displayName: row?.display_name ?? null };
}
