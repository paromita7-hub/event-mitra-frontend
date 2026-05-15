import { API_BASE_URL } from '../constants/api';
import { loadAuthSession, saveAuthSession } from './authStorage';
import { getAccessToken } from './session';
import { setAccessToken } from './session';

type ApiErrorShape = {
  message: string;
};

export type ApiEnvelope<T> = {
  success: boolean;
  message: string;
  data: T;
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
  errors?: ApiErrorShape[];
};

type RequestOptions = Omit<RequestInit, 'body'> & {
  body?: unknown;
  requiresAuth?: boolean;
};

let refreshPromise: Promise<string | null> | null = null;

const buildHeaders = (initHeaders?: HeadersInit, requiresAuth = true) => {
  const headers = new Headers(initHeaders);

  if (!headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  if (requiresAuth) {
    const token = getAccessToken();
    console.log('Token available:', !!token);
    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }
  }

  return headers;
};

export const apiRequest = async <T>(
  path: string,
  { body, headers, requiresAuth = true, ...options }: RequestOptions = {},
): Promise<ApiEnvelope<T>> => {
  const execute = async (tokenRetry = true) => {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers: buildHeaders(headers, requiresAuth),
      body: typeof body === 'undefined' ? undefined : JSON.stringify(body),
    });

    if (response.status === 401 && requiresAuth && tokenRetry) {
      const nextToken = await refreshAccessToken();
      if (nextToken) {
        return execute(false);
      }
    }

    return response;
  };

  const response = await execute();

  const payload = (await response.json().catch(() => null)) as ApiEnvelope<T> | null;

  if (!response.ok || !payload?.success) {
    const detailedMessage =
      Array.isArray(payload?.errors) && payload.errors.length > 0
        ? payload.errors.map((error) => error.message).join('\n')
        : payload?.message;

    throw new Error(detailedMessage || 'Something went wrong. Please try again.');
  }

  return payload;
};

const refreshAccessToken = async () => {
  if (refreshPromise) return refreshPromise;

  refreshPromise = (async () => {
    const session = await loadAuthSession();
    if (!session?.refreshToken) return null;

    const response = await fetch(`${API_BASE_URL}/auth/refresh-token`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ refreshToken: session.refreshToken }),
    });

    const payload = (await response.json().catch(() => null)) as
      | ApiEnvelope<{
          accessToken: string;
          refreshToken?: string;
        }>
      | null;

    if (!response.ok || !payload?.success || !payload.data.accessToken) {
      setAccessToken(null);
      return null;
    }

    const nextAccessToken = payload.data.accessToken;
    const nextRefreshToken = payload.data.refreshToken || session.refreshToken;

    setAccessToken(nextAccessToken);
    await saveAuthSession({
      ...session,
      accessToken: nextAccessToken,
      refreshToken: nextRefreshToken,
    });

    return nextAccessToken;
  })();

  try {
    return await refreshPromise;
  } finally {
    refreshPromise = null;
  }
};
