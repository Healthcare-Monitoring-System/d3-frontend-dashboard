/**
 * lib/api/backend/http.ts — shared fetch wrapper for the backend REST API.
 * All modules in this folder import from here.
 *
 * Features:
 * - Automatic retry on network/5xx errors
 * - Request/response logging for debugging
 * - Timeout handling
 * - Proper error messages with status codes
 * - Credentials included for authentication
 */

const BASE =
  (process.env.NEXT_PUBLIC_API_URL ?? 'https://api.medipulse.life').replace(/\/$/, '') + '/api/v1';

const MAX_RETRIES = 2;
const TIMEOUT_MS = 30000;
const RETRY_DELAY_MS = 1000;

interface ApiError extends Error {
  status?: number;
  statusText?: string;
  originalError?: Error;
}

/**
 * Creates an error with proper context
 */
function createApiError(status: number, statusText: string, message: string): ApiError {
  const error: ApiError = new Error(message);
  error.status = status;
  error.statusText = statusText;
  return error;
}

/**
 * Logs API calls for debugging (only in development)
 */
function logRequest(method: string, url: string, body?: any) {
  if (typeof window !== 'undefined' && process.env.NODE_ENV === 'development') {
    console.log(`[API] ${method} ${url}`, body ? { body } : '');
  }
}

/**
 * Logs API responses for debugging (only in development)
 */
function logResponse(method: string, url: string, status: number, data?: any) {
  if (typeof window !== 'undefined' && process.env.NODE_ENV === 'development') {
    console.log(`[API] ✓ ${method} ${url} ${status}`, data ? { data } : '');
  }
}

/**
 * Logs API errors for debugging
 */
function logError(method: string, url: string, error: Error, attempt?: number) {
  if (typeof window !== 'undefined') {
    const attemptStr = attempt ? ` (attempt ${attempt})` : '';
    console.error(`[API] ✗ ${method} ${url}${attemptStr}`, error.message);
  }
}

/**
 * Fetches with automatic retry and timeout
 */
async function fetchWithRetry<T>(
  url: string,
  init?: RequestInit,
  attempt = 1,
): Promise<T> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const method = init?.method || 'GET';
    logRequest(method, url, init?.body);

    const res = await fetch(url, {
      credentials: 'include',
      ...init,
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        ...(init?.headers ?? {}),
      },
    });

    clearTimeout(timeoutId);

    // Handle non-OK responses
    if (!res.ok) {
      let errorMessage = `HTTP ${res.status}`;
      let errorData: any = {};

      try {
        errorData = await res.json();
        errorMessage = errorData.error ?? errorData.message ?? errorMessage;
      } catch {
        // If response is not JSON, use status text
        errorMessage = res.statusText || errorMessage;
      }

      logError(method, url, new Error(errorMessage), attempt);

      // Return null for 404s instead of throwing
      if (res.status === 404) {
        const error = createApiError(404, 'Not Found', errorMessage);
        throw error;
      }

      // Retry on 5xx or network errors
      if (res.status >= 500 && attempt < MAX_RETRIES) {
        console.warn(`[API] Retrying after ${RETRY_DELAY_MS}ms...`);
        await new Promise(r => setTimeout(r, RETRY_DELAY_MS));
        return fetchWithRetry<T>(url, init, attempt + 1);
      }

      throw createApiError(res.status, res.statusText, errorMessage);
    }

    // Parse response
    const data = await res.json() as T;
    logResponse(method, url, res.status, data);
    return data;
  } catch (err) {
    clearTimeout(timeoutId);

    // Handle timeout
    if (err instanceof Error && err.name === 'AbortError') {
      const error: ApiError = new Error(`Request timeout after ${TIMEOUT_MS}ms`);
      error.originalError = err;
      logError(init?.method || 'GET', url, error, attempt);
      throw error;
    }

    // Handle API errors
    if (err instanceof Error && err.message.startsWith('HTTP')) {
      throw err;
    }

    // Handle network errors with retry
    if (attempt < MAX_RETRIES) {
      console.warn(`[API] Network error, retrying after ${RETRY_DELAY_MS}ms...`);
      await new Promise(r => setTimeout(r, RETRY_DELAY_MS));
      return fetchWithRetry<T>(url, init, attempt + 1);
    }

    // Final error
    const error: ApiError = new Error(
      err instanceof Error ? err.message : 'Unknown error occurred'
    );
    error.originalError = err instanceof Error ? err : undefined;
    logError(init?.method || 'GET', url, error, attempt);
    throw error;
  }
}

/**
 * Main API fetch function - call this from API modules
 */
export async function apiFetch<T>(
  path: string,
  init?: RequestInit,
): Promise<T> {
  const url = `${BASE}${path}`;
  return fetchWithRetry<T>(url, init);
}
