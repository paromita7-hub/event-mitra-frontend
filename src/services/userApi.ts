import { apiRequest } from './apiClient';

export type CurrentUserResponse = {
  user: {
    _id: string;
    role: 'customer' | 'organizer';
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    city?: string;
    avatar?: string;
    profileImage?: string;
    preferences?: {
      currency?: string;
      language?: string;
      notifications?: boolean;
      appearance?: string;
    };
  };
  organizerProfile?: {
    businessName?: string;
  } | null;
};

export const getCurrentUser = async () => {
  const response = await apiRequest<CurrentUserResponse>('/users/me');
  return response.data;
};
