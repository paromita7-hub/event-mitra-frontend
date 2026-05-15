import { apiRequest } from './apiClient';
import type { CustomerEvent, CustomerReview } from '../types/customer';
import type { EventApi, ReviewApi } from './customerShared';
import { mapEvent, mapReview } from './customerShared';

export const eventService = {
  async getEvents(filters: Record<string, string | number | boolean | undefined>) {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') params.set(key, String(value));
    });

    const response = await apiRequest<{ events: EventApi[] }>(
      `/events${params.toString() ? `?${params.toString()}` : ''}`,
      { requiresAuth: false },
    );

    return {
      events: response.data.events.map(mapEvent),
      pagination: response.pagination,
    };
  },

  async getFeaturedEvents(): Promise<CustomerEvent[]> {
    const response = await apiRequest<{ events: EventApi[] }>('/events/featured', { requiresAuth: false });
    return response.data.events.map(mapEvent);
  },

  async getEventById(id: string): Promise<{ event: CustomerEvent; reviews: CustomerReview[] }> {
    const response = await apiRequest<{ event: EventApi; reviews: ReviewApi[] }>(`/events/${id}`, {
      requiresAuth: false,
    });

    return {
      event: mapEvent(response.data.event),
      reviews: response.data.reviews.map(mapReview),
    };
  },
};
