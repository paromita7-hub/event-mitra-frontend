import type {
  CustomerBooking,
  CustomerCity,
  CustomerEvent,
  CustomerOrganizer,
  CustomerReview,
  CustomerTicket,
  CustomerUser,
  CustomerVenue,
  NotificationItem,
  Promo,
} from '../types/customer';
import { formatShortDate, getInitials } from '../utils/format';

const PLACEHOLDER_IMAGE =
  'https://images.unsplash.com/photo-1511578314322-379afb476865?q=80&w=2070&auto=format&fit=crop';
const PLACEHOLDER_AVATAR =
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&q=80';

export const CITY_IMAGES = [
  'https://images.unsplash.com/photo-1494526585095-c41746248156?w=800&q=80',
  'https://images.unsplash.com/photo-1467269204594-9661b134dd2b?w=800&q=80',
  'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=800&q=80',
  'https://images.unsplash.com/photo-1505765050516-f72dcac9c60b?w=800&q=80',
];

export type ApiOrganizer = {
  _id?: string;
  firstName?: string;
  lastName?: string;
  city?: string;
  avatar?: string;
  profileImage?: string;
  phone?: string;
  email?: string;
};

export type ApiOrganizerProfile = {
  _id?: string;
  businessName?: string;
  rating?: number;
  reviewCount?: number;
  isVerified?: boolean;
  specialties?: string[];
};

export type VenueApi = {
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
  availability?: {
    blockedDates?: string[];
    bookedDates?: string[];
  };
  policies?: CustomerVenue['policies'];
};

export type EventApi = {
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
  venueAddress?: string;
  status?: CustomerEvent['status'];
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
  organizer?: ApiOrganizer;
  organizerProfile?: ApiOrganizerProfile;
};

export type ReviewApi = {
  _id: string;
  customer?: {
    firstName?: string;
    lastName?: string;
    city?: string;
    avatar?: string;
  };
  rating: number;
  text: string;
  createdAt: string;
  isVerified?: boolean;
  organizerReply?: {
    text?: string;
    repliedAt?: string;
  };
};

export type BookingApi = {
  _id: string;
  bookingRef: string;
  eventType: string;
  eventDate: string;
  eventTime?: string;
  guestCount?: number;
  specialRequests?: string;
  status: CustomerBooking['status'];
  venue?: {
    _id: string;
    name: string;
    city: string;
    address?: string;
    coverImage?: string;
  };
  organizer?: ApiOrganizer;
  pricing?: CustomerBooking['pricing'];
  payment?: CustomerBooking['payment'];
  timeline?: CustomerBooking['timeline'];
  cancellation?: CustomerBooking['cancellation'];
};

export type TicketApi = {
  _id: string;
  ticketRef: string;
  qrCode?: string;
  status: CustomerTicket['status'];
  quantity: number;
  totalAmount?: number;
  ticketType: {
    name: string;
    price?: number;
  };
  publicEvent?: {
    _id: string;
    title: string;
    date: string;
    coverImage?: string;
    venueName?: string;
    city?: string;
    startTime?: string;
    organizer?: string;
  };
};

export type NotificationApi = NotificationItem;

export type ApiUser = {
  _id: string;
  role: 'customer' | 'organizer';
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  city?: string;
  avatar?: string;
  profileImage?: string;
  promos?: Promo[];
  preferences?: CustomerUser['preferences'];
};

const normalizeImages = (coverImage?: string, images?: string[]) => {
  const list = images?.filter(Boolean) || [];
  if (list.length > 0) return list;
  return coverImage ? [coverImage] : [PLACEHOLDER_IMAGE];
};

const mapOrganizerName = (organizer?: ApiOrganizer, organizerProfile?: ApiOrganizerProfile) =>
  organizerProfile?.businessName ||
  `${organizer?.firstName || ''} ${organizer?.lastName || ''}`.trim() ||
  'Organizer';

export const mapVenue = (venue: VenueApi): CustomerVenue => ({
  id: venue._id,
  name: venue.name,
  organizerName: mapOrganizerName(venue.organizer, venue.organizerProfile),
  organizerAvatar: venue.organizer?.profileImage || venue.organizer?.avatar || PLACEHOLDER_AVATAR,
  organizerId: venue.organizer?._id,
  organizerBusinessName: venue.organizerProfile?.businessName,
  organizerVerified: venue.organizerProfile?.isVerified,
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
  availability: {
    blockedDates: venue.availability?.blockedDates || [],
    bookedDates: venue.availability?.bookedDates || [],
  },
  policies: venue.policies,
});

export const mapEvent = (event: EventApi): CustomerEvent => ({
  id: event._id,
  title: event.title,
  organizerName: mapOrganizerName(event.organizer, event.organizerProfile),
  organizerId: event.organizer?._id,
  city: event.city,
  venue: event.venueName || 'Venue TBA',
  venueAddress: event.venueAddress,
  coverImage: event.coverImage || PLACEHOLDER_IMAGE,
  images: normalizeImages(event.coverImage, event.images),
  date: formatShortDate(event.date),
  rawDate: event.date,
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
  status: event.status,
});

export const mapReview = (review: ReviewApi): CustomerReview => {
  const customerName = `${review.customer?.firstName || 'Guest'} ${review.customer?.lastName || ''}`.trim();

  return {
    id: review._id,
    customerName,
    customerInitials: getInitials(customerName),
    customerCity: review.customer?.city || '',
    rating: review.rating,
    date: formatShortDate(review.createdAt),
    rawDate: review.createdAt,
    text: review.text,
    isVerified: review.isVerified,
    organizerReply: review.organizerReply?.text
      ? {
          text: review.organizerReply.text,
          repliedAt: review.organizerReply.repliedAt,
        }
      : undefined,
  };
};

export const mapBooking = (booking: BookingApi): CustomerBooking => ({
  id: booking._id,
  bookingRef: booking.bookingRef,
  venueId: booking.venue?._id || '',
  venueName: booking.venue?.name || 'Venue',
  venueCity: booking.venue?.city || '',
  venueAddress: booking.venue?.address,
  venueCoverImage: booking.venue?.coverImage || PLACEHOLDER_IMAGE,
  organizerId: booking.organizer?._id,
  organizerName:
    booking.organizer && mapOrganizerName(booking.organizer, undefined),
  organizerPhone: booking.organizer?.phone,
  eventType: booking.eventType,
  date: formatShortDate(booking.eventDate),
  rawEventDate: booking.eventDate,
  eventTime: booking.eventTime,
  guestCount: booking.guestCount,
  specialRequests: booking.specialRequests,
  pricing: booking.pricing,
  payment: booking.payment,
  timeline: booking.timeline,
  cancellation: booking.cancellation,
  status: booking.status,
});

export const mapTicket = (ticket: TicketApi): CustomerTicket => ({
  id: ticket._id,
  eventId: ticket.publicEvent?._id || '',
  eventTitle: ticket.publicEvent?.title || 'Event',
  eventCoverImage: ticket.publicEvent?.coverImage || PLACEHOLDER_IMAGE,
  eventDate: formatShortDate(ticket.publicEvent?.date),
  rawEventDate: ticket.publicEvent?.date,
  eventTime: ticket.publicEvent?.startTime || '',
  eventVenue: ticket.publicEvent?.venueName || '',
  eventCity: ticket.publicEvent?.city,
  organizerId: ticket.publicEvent?.organizer,
  type: ticket.ticketType.name,
  ticketPrice: ticket.ticketType.price,
  quantity: ticket.quantity,
  qrCode: ticket.qrCode || ticket.ticketRef,
  totalAmount: ticket.totalAmount,
  status: ticket.status,
});

export const mapCity = (
  city: { name: string; venueCount: number; coverImage?: string },
  index = 0,
): CustomerCity => ({
  id: `${city.name}-${index}`,
  name: city.name,
  venueCount: city.venueCount,
  coverImage: city.coverImage || CITY_IMAGES[index % CITY_IMAGES.length],
});

export const mapUser = (user: ApiUser): CustomerUser => ({
  id: user._id,
  role: user.role,
  firstName: user.firstName,
  lastName: user.lastName,
  email: user.email,
  phone: user.phone,
  city: user.city,
  avatar: user.avatar,
  profileImage: user.profileImage,
  promos: user.promos,
  preferences: user.preferences,
});

export const mapOrganizer = (organizer: CustomerOrganizer): CustomerOrganizer => organizer;
