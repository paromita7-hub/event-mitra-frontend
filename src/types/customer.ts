export type CustomerVenue = {
  id: string;
  name: string;
  organizerName: string;
  organizerAvatar: string;
  city: string;
  location: string;
  coverImage: string;
  images: string[];
  rating: number;
  reviewCount: number;
  pricePerEvent: number;
  capacity: number;
  eventTypes: string[];
  tags: string[];
  isTopPick?: boolean;
  isFeatured?: boolean;
  description: string;
};

export type CustomerEvent = {
  id: string;
  title: string;
  organizerName?: string;
  city: string;
  venue: string;
  coverImage: string;
  images: string[];
  date: string;
  time: string;
  rating: number;
  reviewCount: number;
  ticketTypes: Array<{
    name: string;
    price: number;
    available: boolean;
    totalSeats?: number;
    soldSeats?: number;
  }>;
  tags: string[];
  category: string;
  isFeatured?: boolean;
  description: string;
};

export type CustomerOrganizer = {
  id: string;
  name: string;
  avatar: string;
  city: string;
  specialty: string;
  rating: number;
  reviewCount: number;
  eventsOrganized: number;
  verified: boolean;
  bio: string;
};

export type CustomerCity = {
  id: string;
  name: string;
  coverImage: string;
  venueCount: number;
};

export type CustomerBooking = {
  id: string;
  bookingRef: string;
  venueId: string;
  venueName: string;
  venueCity: string;
  venueCoverImage: string;
  eventType: string;
  date: string;
  status: 'Upcoming' | 'Past' | 'Cancelled';
};

export type CustomerTicket = {
  id: string;
  eventId: string;
  eventTitle: string;
  eventCoverImage: string;
  eventDate: string;
  eventTime: string;
  eventVenue: string;
  type: string;
  quantity: number;
  qrCode: string;
  status: 'active' | 'used' | 'cancelled' | 'refunded';
};

export type CustomerReview = {
  id: string;
  customerName: string;
  customerCity: string;
  rating: number;
  date: string;
  text: string;
};
