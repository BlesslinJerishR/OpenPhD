import { apiBaseUrl } from './config';
import type { AuthResult } from './types';

const tokenKey = 'openphd.accessToken';
const refreshKey = 'openphd.refreshToken';

export function getAccessToken(): string | null {
  if (typeof window === 'undefined') return null;
  return window.localStorage.getItem(tokenKey);
}

export function getRefreshToken(): string | null {
  if (typeof window === 'undefined') return null;
  return window.localStorage.getItem(refreshKey);
}

export function setTokens(result: AuthResult): void {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(tokenKey, result.accessToken);
  window.localStorage.setItem(refreshKey, result.refreshToken);
}

export function clearTokens(): void {
  if (typeof window === 'undefined') return;
  window.localStorage.removeItem(tokenKey);
  window.localStorage.removeItem(refreshKey);
}

export interface FetchOptions extends RequestInit {
  auth?: boolean;
  query?: Record<string, string | number | boolean | undefined | null>;
  expect?: 'json' | 'text' | 'none';
}

function buildUrl(path: string, query?: FetchOptions['query']): string {
  const base = path.startsWith('http') ? path : `${apiBaseUrl}${path}`;
  if (!query) return base;
  const params = new URLSearchParams();
  Object.entries(query).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') params.set(k, String(v));
  });
  const qs = params.toString();
  return qs ? `${base}?${qs}` : base;
}

export class ApiError extends Error {
  status: number;
  data: unknown;
  constructor(message: string, status: number, data?: unknown) {
    super(message);
    this.status = status;
    this.data = data;
  }
}

let refreshing: Promise<boolean> | null = null;

async function refreshAccessToken(): Promise<boolean> {
  const refresh = getRefreshToken();
  if (!refresh) return false;
  try {
    const res = await fetch(`${apiBaseUrl}/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken: refresh }),
    });
    if (!res.ok) return false;
    const data: AuthResult = await res.json();
    setTokens(data);
    return true;
  } catch {
    return false;
  }
}

export async function apiFetch<T>(path: string, options: FetchOptions = {}): Promise<T> {
  const { auth = false, query, expect = 'json', headers, ...rest } = options;
  const finalHeaders: Record<string, string> = {
    ...(headers as Record<string, string>),
  };
  if (auth) {
    const token = getAccessToken();
    if (token) finalHeaders['Authorization'] = `Bearer ${token}`;
  }

  const doFetch = (): Promise<Response> =>
    fetch(buildUrl(path, query), { headers: finalHeaders, ...rest });

  let res = await doFetch();

  if (res.status === 401 && auth) {
    if (!refreshing) refreshing = refreshAccessToken().finally(() => {
      refreshing = null;
    });
    const ok = await refreshing;
    if (ok) {
      finalHeaders['Authorization'] = `Bearer ${getAccessToken()}`;
      res = await doFetch();
    } else {
      clearTokens();
      throw new ApiError('Session expired', 401);
    }
  }

  if (!res.ok) {
    let data: unknown = null;
    try {
      data = await res.json();
    } catch {
      try {
        data = await res.text();
      } catch {
        data = null;
      }
    }
    const message =
      (data && typeof data === 'object' && 'message' in data
        ? String((data as any).message)
        : typeof data === 'string'
          ? data
          : `Request failed (${res.status})`);
    throw new ApiError(message, res.status, data);
  }

  if (expect === 'none') return undefined as unknown as T;
  if (expect === 'text') return (await res.text()) as unknown as T;
  if (res.status === 204) return undefined as unknown as T;
  return (await res.json()) as T;
}

export const api = {
  get: <T>(path: string, options?: FetchOptions) =>
    apiFetch<T>(path, { ...options, method: 'GET' }),
  post: <T>(path: string, body?: unknown, options?: FetchOptions) =>
    apiFetch<T>(path, {
      ...options,
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...(options?.headers as any) },
      body: body ? JSON.stringify(body) : undefined,
    }),
  patch: <T>(path: string, body?: unknown, options?: FetchOptions) =>
    apiFetch<T>(path, {
      ...options,
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', ...(options?.headers as any) },
      body: body ? JSON.stringify(body) : undefined,
    }),
  remove: <T>(path: string, options?: FetchOptions) =>
    apiFetch<T>(path, { ...options, method: 'DELETE' }),
  upload: <T>(path: string, file: File, fieldName = 'file') => {
    const fd = new FormData();
    fd.append(fieldName, file);
    return apiFetch<T>(path, {
      auth: true,
      method: 'POST',
      body: fd,
    });
  },
};
