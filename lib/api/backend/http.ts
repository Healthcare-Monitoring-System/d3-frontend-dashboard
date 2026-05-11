/**
 * lib/api/backend/http.ts — shared fetch wrapper for the backend REST API.
 * All modules in this folder import from here.
 */

const BASE =
  (process.env.NEXT_PUBLIC_API_URL ?? 'https://api.medipulse.life').replace(/\/$/, '') + '/api/v1';

export async function apiFetch<T>(
  path: string,
  init?: RequestInit,
): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    credentials: 'include',
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({})) as { error?: string; message?: string };
    throw new Error(body.error ?? body.message ?? `API error ${res.status}`);
  }

  // 204 No Content (and 205) have no body — return undefined cast to T.
  if (res.status === 204 || res.status === 205) {
    return undefined as unknown as T;
  }

  return res.json() as Promise<T>;
}
