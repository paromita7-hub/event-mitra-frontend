import { apiRequest } from './apiClient';
import type { CustomerOrganizer } from '../types/customer';

export const organizerService = {
  async getFeaturedOrganizers(): Promise<CustomerOrganizer[]> {
    const response = await apiRequest<{ organizers: CustomerOrganizer[] }>('/organizer/featured', {
      requiresAuth: false,
    });

    return response.data.organizers;
  },
};
