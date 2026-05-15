import { apiRequest } from './apiClient';
import type { EventApi, VenueApi } from './customerShared';
import { mapEvent, mapVenue } from './customerShared';

export const searchService = {
  async search(
    query: string,
    filters: Record<string, string | number | boolean | undefined> = {},
  ) {
    const params = new URLSearchParams();
    if (query.trim()) params.set('q', query.trim());
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') params.set(key, String(value));
    });

    const response = await apiRequest<{ venues: VenueApi[]; events: EventApi[]; totalResults: number }>(
      `/search${params.toString() ? `?${params.toString()}` : ''}`,
      { requiresAuth: false },
    );

    return {
      venues: response.data.venues.map(mapVenue),
      events: response.data.events.map(mapEvent),
      totalResults: response.data.totalResults,
      pagination: response.pagination,
    };
  },

  async getSuggestions(query: string) {
    if (query.trim().length < 2) return [];

    const response = await apiRequest<{ suggestions: string[] }>(
      `/search/suggestions?q=${encodeURIComponent(query.trim())}`,
      { requiresAuth: false },
    );

    return response.data.suggestions;
  },
};
