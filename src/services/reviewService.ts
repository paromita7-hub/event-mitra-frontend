import { apiRequest } from './apiClient';
import type { CustomerReview } from '../types/customer';
import type { ReviewApi } from './customerShared';
import { mapReview } from './customerShared';
import { bookingService } from './bookingService';
import { ticketService } from './ticketService';

export const reviewService = {
  async getVenueReviews(venueId: string, options: Record<string, string | number | undefined> = {}) {
    const params = new URLSearchParams();
    Object.entries(options).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') params.set(key, String(value));
    });

    const response = await apiRequest<{ reviews: ReviewApi[] }>(
      `/reviews/venue/${venueId}${params.toString() ? `?${params.toString()}` : ''}`,
      { requiresAuth: false },
    );

    return {
      reviews: response.data.reviews.map(mapReview),
      pagination: response.pagination,
    };
  },

  async getEventReviews(eventId: string, options: Record<string, string | number | undefined> = {}) {
    const params = new URLSearchParams();
    Object.entries(options).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') params.set(key, String(value));
    });

    const response = await apiRequest<{ reviews: ReviewApi[] }>(
      `/reviews/event/${eventId}${params.toString() ? `?${params.toString()}` : ''}`,
      { requiresAuth: false },
    );

    return {
      reviews: response.data.reviews.map(mapReview),
      pagination: response.pagination,
    };
  },

  async createReview(payload: {
    entityType: 'venue' | 'event';
    entityId: string;
    rating: number;
    text: string;
    bookingId?: string;
    ticketId?: string;
  }) {
    const response = await apiRequest<{ review: ReviewApi }>('/reviews', {
      method: 'POST',
      body: payload,
    });

    return mapReview(response.data.review);
  },

  async canReview(
    entityType: 'venue' | 'event',
    entityId: string,
    referenceId?: string,
  ): Promise<{ canReview: boolean; reason?: string; bookingId?: string; ticketId?: string }> {
    if (entityType === 'venue') {
      const result = await bookingService.getMyBookings({ limit: 100 });
      const eligible = result.bookings.find(
        (booking) =>
          booking.venueId === entityId &&
          (booking.status === 'completed' || booking.status === 'confirmed') &&
          (!referenceId || booking.id === referenceId),
      );

      return eligible
        ? { canReview: true, bookingId: eligible.id }
        : { canReview: false, reason: 'Complete a booking before reviewing this venue.' };
    }

    const result = await ticketService.getMyTickets({ limit: 100 });
    const eligible = result.tickets.find(
      (ticket) =>
        ticket.eventId === entityId &&
        (ticket.status === 'used' || ticket.status === 'active') &&
        (!referenceId || ticket.id === referenceId),
    );

    return eligible
      ? { canReview: true, ticketId: eligible.id }
      : { canReview: false, reason: 'Use a valid ticket before reviewing this event.' };
  },
};
