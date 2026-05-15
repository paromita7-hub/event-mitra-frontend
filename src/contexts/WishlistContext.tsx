import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useAuth } from '../constants/authStore';
import { wishlistService } from '../services/wishlistService';
import { useToast } from './ToastContext';

type WishlistContextValue = {
  venueIds: string[];
  eventIds: string[];
  isLoading: boolean;
  toggleVenue: (id: string) => Promise<void>;
  toggleEvent: (id: string) => Promise<void>;
  isVenueWishlisted: (id: string) => boolean;
  isEventWishlisted: (id: string) => boolean;
  refresh: () => Promise<void>;
  clear: () => void;
};

const WishlistContext = createContext<WishlistContextValue | undefined>(undefined);

export const WishlistProvider: React.FC<React.PropsWithChildren> = ({ children }) => {
  const { isAuthenticated, role } = useAuth();
  const { showToast } = useToast();
  const [venueIds, setVenueIds] = useState<string[]>([]);
  const [eventIds, setEventIds] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const hydrate = useCallback(async () => {
    if (!isAuthenticated || role !== 'customer') {
      setVenueIds([]);
      setEventIds([]);
      return;
    }

    setIsLoading(true);
    try {
      const wishlist = await wishlistService.getWishlist();
      setVenueIds(wishlist.venues.map((venue) => venue.id));
      setEventIds(wishlist.events.map((event) => event.id));
    } finally {
      setIsLoading(false);
    }
  }, [isAuthenticated, role]);

  useEffect(() => {
    void hydrate();
  }, [hydrate]);

  const toggleVenue = useCallback(
    async (id: string) => {
      const existed = venueIds.includes(id);
      setVenueIds((current) => (existed ? current.filter((item) => item !== id) : [...current, id]));

      try {
        await wishlistService.toggleVenue(id);
        showToast(existed ? 'Removed from wishlist' : 'Saved to wishlist', 'success');
      } catch (error) {
        setVenueIds((current) => (existed ? [...current, id] : current.filter((item) => item !== id)));
        showToast(error instanceof Error ? error.message : 'Unable to update wishlist.', 'error');
      }
    },
    [showToast, venueIds],
  );

  const toggleEvent = useCallback(
    async (id: string) => {
      const existed = eventIds.includes(id);
      setEventIds((current) => (existed ? current.filter((item) => item !== id) : [...current, id]));

      try {
        await wishlistService.toggleEvent(id);
        showToast(existed ? 'Removed from wishlist' : 'Saved to wishlist', 'success');
      } catch (error) {
        setEventIds((current) => (existed ? [...current, id] : current.filter((item) => item !== id)));
        showToast(error instanceof Error ? error.message : 'Unable to update wishlist.', 'error');
      }
    },
    [eventIds, showToast],
  );

  const clear = useCallback(() => {
    setVenueIds([]);
    setEventIds([]);
  }, []);

  const value = useMemo(
    () => ({
      venueIds,
      eventIds,
      isLoading,
      toggleVenue,
      toggleEvent,
      isVenueWishlisted: (id: string) => venueIds.includes(id),
      isEventWishlisted: (id: string) => eventIds.includes(id),
      refresh: hydrate,
      clear,
    }),
    [clear, eventIds, hydrate, isLoading, toggleEvent, toggleVenue, venueIds],
  );

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
};

export const useWishlist = () => {
  const context = useContext(WishlistContext);
  if (!context) throw new Error('useWishlist must be used within WishlistProvider');
  return context;
};
