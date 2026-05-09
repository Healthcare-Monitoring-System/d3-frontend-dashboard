const DEFAULT_BACKEND_URL = 'https://api.medipulse.life';
const DEFAULT_FRONTEND_URL = 'https://medipulse.life';
export const DEFAULT_LOGIN_RETURN_PATH = '/admin/dashboard';

function getBackendUrl(): string {
  return process.env.NEXT_PUBLIC_BACKEND_URL ?? process.env.NEXT_PUBLIC_API_URL ?? DEFAULT_BACKEND_URL;
}

function getFrontendUrl(): string {
  if (process.env.NEXT_PUBLIC_FRONTEND_URL) {
    return process.env.NEXT_PUBLIC_FRONTEND_URL;
  }

  if (typeof window !== 'undefined') {
    return window.location.origin;
  }

  return DEFAULT_FRONTEND_URL;
}

function normalizeReturnPath(returnPath: string): string {
  if (!returnPath) {
    return DEFAULT_LOGIN_RETURN_PATH;
  }

  return returnPath.startsWith('/') ? returnPath : `/${returnPath}`;
}

export function resolveLoginReturnPath(from: string | null | undefined): string {
  const normalizedFrom = normalizeReturnPath(from ?? '');

  if (normalizedFrom === '/login' || normalizedFrom.startsWith('/login/')) {
    return DEFAULT_LOGIN_RETURN_PATH;
  }

  return normalizedFrom;
}

export function buildLoginPageHref(returnPath: string = DEFAULT_LOGIN_RETURN_PATH): string {
  const normalizedReturnPath = resolveLoginReturnPath(returnPath);
  return `/login?from=${encodeURIComponent(normalizedReturnPath)}`;
}

function buildFrontendReturnTo(returnPath: string): string {
  const normalizedReturnPath = resolveLoginReturnPath(returnPath);
  const frontendUrl = new URL(getFrontendUrl());

  if (frontendUrl.hostname === 'localhost' || frontendUrl.hostname === '127.0.0.1') {
    const callbackUrl = new URL('/callback', frontendUrl);
    callbackUrl.searchParams.set('dest', normalizedReturnPath);
    return callbackUrl.toString();
  }

  return new URL(normalizedReturnPath, frontendUrl).toString();
}

export function buildBackendLoginUrl(returnPath: string = DEFAULT_LOGIN_RETURN_PATH): string {
  const loginUrl = new URL(`${getBackendUrl()}/api/auth/login`);
  loginUrl.searchParams.set('returnTo', buildFrontendReturnTo(returnPath));
  return loginUrl.toString();
}

export function redirectToBackendLogin(returnPath: string = DEFAULT_LOGIN_RETURN_PATH): void {
  window.location.href = buildBackendLoginUrl(returnPath);
}
