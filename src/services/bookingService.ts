import { apiRequest } from './apiClient';
import type { CustomerBooking } from '../types/customer';
import type { BookingApi } from './customerShared';
import { mapBooking } from './customerShared';

export const bookingService = {
  async createBooking(payload: {
    venueId: string;
    eventType: string;
    eventDate: string;
    eventTime?: string;
    guestCount: number;
    specialRequests?: string;
    advanceAmount: number;
  }) {
    const response = await apiRequest<{ booking: BookingApi }>('/bookings', {
      method: 'POST',
      body: payload,
    });

    return mapBooking(response.data.booking);
  },

  async getMyBookings(filters: Record<string, string | number | undefined> = {}) {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') params.set(key, String(value));
    });

    const response = await apiRequest<{ bookings: BookingApi[] }>(
      `/bookings/my-bookings${params.toString() ? `?${params.toString()}` : ''}`,
    );

    return {
      bookings: response.data.bookings.map(mapBooking),
      pagination: response.pagination,
    };
  },

  async getBookingById(id: string): Promise<CustomerBooking> {
    const response = await apiRequest<{ booking: BookingApi }>(`/bookings/${id}`);
    return mapBooking(response.data.booking);
  },

  async cancelBooking(id: string, reason: string) {
    const response = await apiRequest<{ booking: BookingApi }>(`/bookings/${id}/cancel`, {
      method: 'PATCH',
      body: { reason },
    });

    return mapBooking(response.data.booking);
  },
};
