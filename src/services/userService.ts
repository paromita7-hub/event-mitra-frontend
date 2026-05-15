import { apiRequest } from './apiClient';
import type { CustomerUser, Promo } from '../types/customer';
import type { ApiUser } from './customerShared';
import { mapUser } from './customerShared';

export const userService = {
  async getMe(): Promise<CustomerUser> {
    const response = await apiRequest<{ user: ApiUser }>('/users/me');
    return mapUser(response.data.user);
  },

  async updateMe(payload: {
    firstName?: string;
    lastName?: string;
    phone?: string;
    city?: string;
    profileImage?: string;
  }): Promise<CustomerUser> {
    const response = await apiRequest<{ user: ApiUser }>('/users/me', {
      method: 'PATCH',
      body: payload,
    });

    return mapUser(response.data.user);
  },

  async updatePreferences(payload: CustomerUser['preferences']): Promise<CustomerUser['preferences']> {
    const response = await apiRequest<{ preferences: CustomerUser['preferences'] }>('/users/me/preferences', {
      method: 'PATCH',
      body: payload,
    });

    return response.data.preferences || {};
  },

  async getPromos(): Promise<Promo[]> {
    const response = await apiRequest<{ promos: Promo[] }>('/users/me/promos');
    return response.data.promos || [];
  },
};
