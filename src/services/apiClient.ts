import { API_BASE_URL } from '../constants/api';
import { getAccessToken } from './session';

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
  console.log(`API Request: ${options.method || 'GET'} ${API_BASE_URL}${path}`, { body, requiresAuth });
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: buildHeaders(headers, requiresAuth),
    body: typeof body === 'undefined' ? undefined : JSON.stringify(body),
  });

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
