import { apiRequest } from './apiClient';
import type { CustomerReview, CustomerVenue } from '../types/customer';
import type { ReviewApi, VenueApi } from './customerShared';
import { mapReview, mapVenue, mapCity } from './customerShared';

export const venueService = {
  async getVenues(filters: Record<string, string | number | boolean | undefined>) {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') params.set(key, String(value));
    });

    const response = await apiRequest<{ venues: VenueApi[] }>(
      `/venues${params.toString() ? `?${params.toString()}` : ''}`,
      { requiresAuth: false },
    );

    return {
      venues: response.data.venues.map(mapVenue),
      pagination: response.pagination,
    };
  },

  async getFeaturedVenues(): Promise<CustomerVenue[]> {
    const response = await apiRequest<{ venues: VenueApi[] }>('/venues/featured', { requiresAuth: false });
    return response.data.venues.map(mapVenue);
  },

  async getTopPickVenues(): Promise<CustomerVenue[]> {
    const response = await apiRequest<{ venues: VenueApi[] }>('/venues/top-picks', { requiresAuth: false });
    return response.data.venues.map(mapVenue);
  },

  async getCities() {
    const response = await apiRequest<{ cities: Array<{ name: string; venueCount: number }> }>(
      '/venues/cities',
      { requiresAuth: false },
    );

    return response.data.cities.map(mapCity);
  },

  async getVenueById(id: string): Promise<{ venue: CustomerVenue; reviews: CustomerReview[] }> {
    const response = await apiRequest<{ venue: VenueApi; reviews: ReviewApi[] }>(`/venues/${id}`, {
      requiresAuth: false,
    });

    return {
      venue: mapVenue(response.data.venue),
      reviews: response.data.reviews.map(mapReview),
    };
  },
};
