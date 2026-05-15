import { apiRequest } from './apiClient';
import type { Enquiry } from '../types/customer';

export const enquiryService = {
  async createEnquiry(payload: {
    organizerId: string;
    venueId?: string;
    eventType: string;
    preferredDate?: string;
    guestCount?: number;
    budgetMin?: number;
    budgetMax?: number;
    message: string;
  }) {
    const response = await apiRequest<{ enquiry: Enquiry }>('/enquiries', {
      method: 'POST',
      body: payload,
    });

    return response.data.enquiry;
  },

  async getMyEnquiries() {
    const response = await apiRequest<{ enquiries: Enquiry[] }>('/enquiries/my-enquiries');
    return response.data.enquiries;
  },
};
