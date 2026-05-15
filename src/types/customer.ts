export type CustomerVenue = {
  id: string;
  name: string;
  organizerName: string;
  organizerAvatar: string;
  organizerId?: string;
  organizerBusinessName?: string;
  organizerVerified?: boolean;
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
  amenities: string[];
  isTopPick?: boolean;
  isFeatured?: boolean;
  description: string;
  availability?: {
    blockedDates: string[];
    bookedDates: string[];
  };
  policies?: {
    minAdvanceBookingDays?: number;
    cancellationPolicy?: 'full_refund' | 'partial_refund' | 'no_refund';
    checkInTime?: string;
    checkOutTime?: string;
    securityDeposit?: number;
    specialTerms?: string;
  };
};

export type CustomerEvent = {
  id: string;
  title: string;
  organizerName?: string;
  organizerId?: string;
  city: string;
  venue: string;
  venueAddress?: string;
  coverImage: string;
  images: string[];
  date: string;
  rawDate?: string;
  time: string;
  rating: number;
  reviewCount: number;
  ticketTypes: Array<{
    name: string;
    price: number;
    available: boolean;
    totalSeats: number;
    soldSeats: number;
  }>;
  tags: string[];
  category: string;
  isFeatured?: boolean;
  description: string;
  status?: 'draft' | 'published' | 'paused' | 'completed' | 'cancelled';
};

export type CustomerOrganizer = {
  id: string;
  name: string;
  avatar: string;
  businessName?: string;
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
  venueAddress?: string;
  venueCoverImage: string;
  organizerId?: string;
  organizerName?: string;
  organizerPhone?: string;
  eventType: string;
  date: string;
  rawEventDate?: string;
  eventTime?: string;
  guestCount?: number;
  specialRequests?: string;
  pricing?: {
    venueCharge: number;
    platformCommission: number;
    totalAmount: number;
  };
  payment?: {
    advancePaid: number;
    balanceDue: number;
    paymentStatus: 'pending' | 'partial' | 'paid';
  };
  timeline?: Array<{
    event: string;
    timestamp: string;
  }>;
  cancellation?: {
    reason?: string;
    refundAmount?: number;
  };
  status: 'pending_approval' | 'confirmed' | 'cancelled' | 'completed';
};

export type CustomerTicket = {
  id: string;
  eventId: string;
  eventTitle: string;
  eventCoverImage: string;
  eventDate: string;
  rawEventDate?: string;
  eventTime: string;
  eventVenue: string;
  eventCity?: string;
  organizerId?: string;
  type: string;
  ticketPrice?: number;
  quantity: number;
  qrCode: string;
  totalAmount?: number;
  status: 'active' | 'used' | 'cancelled' | 'refunded';
};

export type CustomerReview = {
  id: string;
  customerName: string;
  customerInitials?: string;
  customerCity: string;
  rating: number;
  date: string;
  rawDate?: string;
  text: string;
  isVerified?: boolean;
  organizerReply?: {
    text: string;
    repliedAt?: string;
  };
};

export type NotificationItem = {
  id: string;
  type:
    | 'new_booking'
    | 'booking_confirmed'
    | 'booking_cancelled'
    | 'new_enquiry'
    | 'enquiry_replied'
    | 'payout_processed'
    | 'review_received'
    | 'listing_approved'
    | 'ticket_purchased'
    | 'system_alert'
    | 'promo';
  title: string;
  message: string;
  isRead: boolean;
  actionRoute?: string;
  createdAt: string;
};

export type Promo = {
  code: string;
  discount: number;
  expiresAt: string;
  used: boolean;
};

export type CustomerUser = {
  id: string;
  role: 'customer' | 'organizer';
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  city?: string;
  avatar?: string;
  profileImage?: string;
  promos?: Promo[];
  preferences?: {
    currency?: string;
    language?: string;
    notifications?: boolean;
    appearance?: string;
  };
};

export type Enquiry = {
  id: string;
  organizerId: string;
  venueId?: string;
  eventType: string;
  preferredDate?: string;
  guestCount?: number;
  budgetMin?: number;
  budgetMax?: number;
  message: string;
  status: 'new' | 'replied' | 'closed';
  createdAt: string;
};
