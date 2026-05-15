import { apiRequest } from './apiClient';
import type { EventApi, VenueApi } from './customerShared';
import { mapEvent, mapVenue } from './customerShared';

type WishlistResponse = {
  wishlist: {
    venues: VenueApi[];
    events: EventApi[];
  };
  added?: boolean;
};

export const wishlistService = {
  async getWishlist() {
    const response = await apiRequest<WishlistResponse>('/wishlist');

    return {
      venues: response.data.wishlist.venues.map(mapVenue),
      events: response.data.wishlist.events.map(mapEvent),
    };
  },

  async toggleVenue(venueId: string) {
    const response = await apiRequest<WishlistResponse>(`/wishlist/venue/${venueId}`, {
      method: 'POST',
    });

    return {
      added: Boolean(response.data.added),
      venues: response.data.wishlist.venues.map(mapVenue),
      events: response.data.wishlist.events.map(mapEvent),
    };
  },

  async toggleEvent(eventId: string) {
    const response = await apiRequest<WishlistResponse>(`/wishlist/event/${eventId}`, {
      method: 'POST',
    });

    return {
      added: Boolean(response.data.added),
      venues: response.data.wishlist.venues.map(mapVenue),
      events: response.data.wishlist.events.map(mapEvent),
    };
  },
};
