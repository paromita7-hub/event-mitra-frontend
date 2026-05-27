import { API_BASE_URL } from '../constants/api';

type ApiEnvelope<T> = {
  success: boolean;
  message: string;
  data: T;
  errors?: Array<{
    path: string;
    message: string;
  }>;
};

export type AuthRole = 'customer' | 'organizer' | 'admin';

export type AuthUserPayload = {
  _id: string;
  role: AuthRole;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  city?: string;
  avatar?: string;
  profileImage?: string;
};

export type OrganizerProfilePayload = {
  businessName?: string;
};

export type AuthSessionPayload = {
  accessToken: string;
  refreshToken: string;
  user: AuthUserPayload;
  organizerProfile?: OrganizerProfilePayload | null;
};

type RegisterPayload = {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  phone: string;
  city?: string;
  role: AuthRole;
  businessName?: string;
  businessDescription?: string;
  specialties?: string[];
  yearsOfExperience?: string;
  address?: string;
};

type LoginPayload = {
  email: string;
  password: string;
  role: AuthRole;
};

type VerifyOtpPayload = {
  email: string;
  otp: string;
  purpose: 'email_verify' | 'forgot_password';
};

const post = async <T>(path: string, body: unknown): Promise<ApiEnvelope<T>> => {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });

  const payload = await response.json().catch(() => null);

  if (!response.ok || !payload?.success) {
    const detailedMessage =
      Array.isArray(payload?.errors) && payload.errors.length > 0
        ? payload.errors.map((error: { message: string }) => error.message).join('\n')
        : payload?.message;

    throw new Error(detailedMessage || 'Something went wrong. Please try again.');
  }

  return payload as ApiEnvelope<T>;
};

export const registerUser = (payload: RegisterPayload) =>
  post<{ userId: string }>('/auth/register', payload);

export const loginUser = (payload: LoginPayload) =>
  post<AuthSessionPayload>('/auth/login', payload);

export const adminLoginUser = (email: string, password: string) =>
  post<AuthSessionPayload>('/auth/admin-login', { email, password });

export const verifyOtp = (payload: VerifyOtpPayload) =>
  post<AuthSessionPayload | { verified: true }>('/auth/verify-otp', payload);

export const resendOtp = (payload: Omit<VerifyOtpPayload, 'otp'>) =>
  post<{ message: string }>('/auth/resend-otp', payload);

export const requestPasswordResetOtp = (email: string) =>
  post<{ message: string }>('/auth/forgot-password', { email });

export const resetPassword = (email: string, newPassword: string) =>
  post<{ message: string }>('/auth/reset-password', { email, newPassword });
