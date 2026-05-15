import { apiRequest } from './apiClient';
import type {
  CustomerBooking,
  CustomerCity,
  CustomerEvent,
  CustomerOrganizer,
  CustomerReview,
  CustomerTicket,
  CustomerVenue,
} from '../types/customer';

const PLACEHOLDER_IMAGE = 'https://images.unsplash.com/photo-1511578314322-379afb476865?q=80&w=2070&auto=format&fit=crop';
const PLACEHOLDER_AVATAR = 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&q=80';

const CITY_IMAGES = [
  'https://images.unsplash.com/photo-1494526585095-c41746248156?w=800&q=80',
  'https://images.unsplash.com/photo-1467269204594-9661b134dd2b?w=800&q=80',
  'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=800&q=80',
  'https://images.unsplash.com/photo-1505765050516-f72dcac9c60b?w=800&q=80',
];

const formatShortDate = (value?: string | Date) =>
  value
    ? new Date(value).toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      })
    : '';

const normalizeImages = (coverImage?: string, images?: string[]) => {
  const list = images?.filter(Boolean) || [];
  if (list.length > 0) return list;
  return coverImage ? [coverImage] : [PLACEHOLDER_IMAGE];
};

type ApiOrganizer = {
  firstName?: string;
  lastName?: string;
  city?: string;
  avatar?: string;
  profileImage?: string;
};

type ApiOrganizerProfile = {
  businessName?: string;
  rating?: number;
  reviewCount?: number;
  isVerified?: boolean;
  specialties?: string[];
};

type VenueApi = {
  _id: string;
  name: string;
  description?: string;
  city: string;
  address: string;
  coverImage?: string;
  images?: string[];
  capacity: number;
  pricePerEvent: number;
  eventTypes?: string[];
  amenities?: string[];
  tags?: string[];
  rating?: number;
  reviewCount?: number;
  isTopPick?: boolean;
  isFeatured?: boolean;
  organizer?: ApiOrganizer;
  organizerProfile?: ApiOrganizerProfile;
};

type EventApi = {
  _id: string;
  title: string;
  description?: string;
  category: string;
  coverImage?: string;
  images?: string[];
  date: string;
  startTime: string;
  endTime?: string;
  city: string;
  venueName?: string;
  ticketTypes: Array<{
    name: string;
    price: number;
    totalSeats: number;
    soldSeats: number;
    available?: boolean;
  }>;
  tags?: string[];
  isFeatured?: boolean;
  rating?: number;
  reviewCount?: number;
};

type ReviewApi = {
  _id: string;
  customer?: {
    firstName?: string;
    lastName?: string;
    city?: string;
  };
  rating: number;
  text: string;
  createdAt: string;
};

type BookingApi = {
  _id: string;
  bookingRef: string;
  eventType: string;
  eventDate: string;
  status: 'pending_approval' | 'confirmed' | 'cancelled' | 'completed';
  venue?: {
    _id: string;
    name: string;
    city: string;
    coverImage?: string;
  };
};

type TicketApi = {
  _id: string;
  ticketRef: string;
  status: 'active' | 'used' | 'cancelled' | 'refunded';
  quantity: number;
  ticketType: {
    name: string;
  };
  publicEvent?: {
    _id: string;
    title: string;
    date: string;
    coverImage?: string;
    venueName?: string;
    city?: string;
    startTime?: string;
  };
};

const mapOrganizerName = (organizer?: ApiOrganizer, organizerProfile?: ApiOrganizerProfile) =>
  organizerProfile?.businessName || `${organizer?.firstName || ''} ${organizer?.lastName || ''}`.trim() || 'Organizer';

const mapVenue = (venue: VenueApi): CustomerVenue => ({
  id: venue._id,
  name: venue.name,
  organizerName: mapOrganizerName(venue.organizer, venue.organizerProfile),
  organizerAvatar: venue.organizer?.profileImage || venue.organizer?.avatar || PLACEHOLDER_AVATAR,
  city: venue.city,
  location: venue.address,
  coverImage: venue.coverImage || PLACEHOLDER_IMAGE,
  images: normalizeImages(venue.coverImage, venue.images),
  rating: venue.rating || 0,
  reviewCount: venue.reviewCount || 0,
  pricePerEvent: venue.pricePerEvent,
  capacity: venue.capacity,
  eventTypes: venue.eventTypes || [],
  tags: venue.tags?.length ? venue.tags : venue.amenities || [],
  amenities: venue.amenities || [],
  isTopPick: venue.isTopPick,
  isFeatured: venue.isFeatured,
  description: venue.description || '',
});

const mapEvent = (event: EventApi): CustomerEvent => ({
  id: event._id,
  title: event.title,
  organizerName: undefined,
  city: event.city,
  venue: event.venueName || 'Venue TBA',
  coverImage: event.coverImage || PLACEHOLDER_IMAGE,
  images: normalizeImages(event.coverImage, event.images),
  date: formatShortDate(event.date),
  time: event.endTime ? `${event.startTime} - ${event.endTime}` : event.startTime,
  rating: event.rating || 0,
  reviewCount: event.reviewCount || 0,
  ticketTypes: event.ticketTypes.map((ticket) => ({
    name: ticket.name,
    price: ticket.price,
    totalSeats: ticket.totalSeats,
    soldSeats: ticket.soldSeats,
    available: ticket.soldSeats < ticket.totalSeats,
  })),
  tags: event.tags || [],
  category: event.category,
  isFeatured: event.isFeatured,
  description: event.description || '',
});

const mapReview = (review: ReviewApi): CustomerReview => ({
  id: review._id,
  customerName: `${review.customer?.firstName || 'Guest'} ${review.customer?.lastName || ''}`.trim(),
  customerCity: review.customer?.city || '',
  rating: review.rating,
  date: formatShortDate(review.createdAt),
  text: review.text,
});

const mapBookingStatus = (status: BookingApi['status']): CustomerBooking['status'] => {
  if (status === 'cancelled') return 'cancelled';
  if (status === 'completed') return 'completed';
  if (status === 'confirmed') return 'confirmed';
  return 'pending_approval';
};

const mapBooking = (booking: BookingApi): CustomerBooking => ({
  id: booking._id,
  bookingRef: booking.bookingRef,
  venueId: booking.venue?._id || '',
  venueName: booking.venue?.name || 'Venue',
  venueCity: booking.venue?.city || '',
  venueCoverImage: booking.venue?.coverImage || PLACEHOLDER_IMAGE,
  eventType: booking.eventType,
  date: formatShortDate(booking.eventDate),
  status: mapBookingStatus(booking.status),
});

const mapTicket = (ticket: TicketApi): CustomerTicket => ({
  id: ticket._id,
  eventId: ticket.publicEvent?._id || '',
  eventTitle: ticket.publicEvent?.title || 'Event',
  eventCoverImage: ticket.publicEvent?.coverImage || PLACEHOLDER_IMAGE,
  eventDate: formatShortDate(ticket.publicEvent?.date),
  eventTime: ticket.publicEvent?.startTime || '',
  eventVenue: ticket.publicEvent?.venueName || '',
  type: ticket.ticketType.name,
  quantity: ticket.quantity,
  qrCode: ticket.ticketRef,
  status: ticket.status,
});

export const getTopPickVenues = async () => {
  const response = await apiRequest<{ venues: VenueApi[] }>('/venues/top-picks', { requiresAuth: false });
  return response.data.venues.map(mapVenue);
};

export const getFeaturedVenues = async () => {
  const response = await apiRequest<{ venues: VenueApi[] }>('/venues/featured', { requiresAuth: false });
  return response.data.venues.map(mapVenue);
};

export const getVenueCities = async () => {
  const response = await apiRequest<{ cities: Array<{ name: string; venueCount: number }> }>(
    '/venues/cities',
    { requiresAuth: false },
  );

  return response.data.cities.map((city, index) => ({
    id: `${city.name}-${index}`,
    name: city.name,
    venueCount: city.venueCount,
    coverImage: CITY_IMAGES[index % CITY_IMAGES.length],
  })) as CustomerCity[];
};

export const getFeaturedOrganizers = async () => {
  const response = await apiRequest<{ organizers: CustomerOrganizer[] }>('/organizer/featured', { requiresAuth: false });
  return response.data.organizers;
};

export const getFeaturedEvents = async () => {
  const response = await apiRequest<{ events: EventApi[] }>('/events/featured', { requiresAuth: false });
  return response.data.events.map(mapEvent);
};

export const getVenueById = async (id: string) => {
  const response = await apiRequest<{ venue: VenueApi; reviews: ReviewApi[] }>(`/venues/${id}`, {
    requiresAuth: false,
  });
  return {
    venue: mapVenue(response.data.venue),
    reviews: response.data.reviews.map(mapReview),
  };
};

export const getEventById = async (id: string) => {
  const response = await apiRequest<{ event: EventApi; reviews: ReviewApi[] }>(`/events/${id}`, {
    requiresAuth: false,
  });
  return {
    event: mapEvent(response.data.event),
    rawEvent: response.data.event,
    reviews: response.data.reviews.map(mapReview),
  };
};

export const searchAll = async (query: string) => {
  const params = new URLSearchParams();
  if (query.trim()) params.set('q', query.trim());
  const response = await apiRequest<{ venues: VenueApi[]; events: EventApi[]; totalResults: number }>(
    `/search${params.toString() ? `?${params.toString()}` : ''}`,
    { requiresAuth: false },
  );

  return {
    venues: response.data.venues.map(mapVenue),
    events: response.data.events.map(mapEvent),
    totalResults: response.data.totalResults,
  };
};

export const getWishlist = async () => {
  const response = await apiRequest<{ wishlist: { venues: VenueApi[]; events: EventApi[] } }>('/wishlist');
  return {
    venues: response.data.wishlist.venues.map(mapVenue),
    events: response.data.wishlist.events.map(mapEvent),
  };
};

export const toggleVenueWishlist = async (venueId: string) => {
  const response = await apiRequest<{ wishlist: { venues: VenueApi[]; events: EventApi[] } }>(
    `/wishlist/venue/${venueId}`,
    { method: 'POST' },
  );
  return {
    venues: response.data.wishlist.venues.map(mapVenue),
    events: response.data.wishlist.events.map(mapEvent),
  };
};

export const toggleEventWishlist = async (eventId: string) => {
  const response = await apiRequest<{ wishlist: { venues: VenueApi[]; events: EventApi[] } }>(
    `/wishlist/event/${eventId}`,
    { method: 'POST' },
  );
  return {
    venues: response.data.wishlist.venues.map(mapVenue),
    events: response.data.wishlist.events.map(mapEvent),
  };
};

export const getMyBookings = async () => {
  const response = await apiRequest<{ bookings: BookingApi[] }>('/bookings/my-bookings');
  return response.data.bookings.map(mapBooking);
};

export const getMyTickets = async () => {
  const response = await apiRequest<{ tickets: TicketApi[] }>('/tickets/my-tickets');
  return response.data.tickets.map(mapTicket);
};

export const purchaseTicket = async (payload: { eventId: string; ticketTypeIndex: number; quantity: number }) => {
  const response = await apiRequest<{ ticket: TicketApi }>('/tickets/purchase', {
    method: 'POST',
    body: payload,
  });
  return mapTicket(response.data.ticket);
};

export const customerMappers = {
  mapVenue,
  mapEvent,
  mapReview,
  mapBooking,
  mapTicket,
};
