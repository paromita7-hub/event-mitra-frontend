import type {
  AnalyticsData,
  Booking as OrganizerBooking,
  Enquiry as OrganizerEnquiry,
  Notification as OrganizerNotification,
  Payout as OrganizerPayout,
  PublicEventListing,
  Review as OrganizerReview,
  VenueListing,
} from '../constants/organizerDummyData';
import { apiRequest } from './apiClient';

type MaybePopulatedUser = {
  _id: string;
  firstName?: string;
  lastName?: string;
  city?: string;
  avatar?: string;
  phone?: string;
  email?: string;
  profileImage?: string;
};

type MaybePopulatedVenue = {
  _id: string;
  name?: string;
  city?: string;
  address?: string;
  coverImage?: string;
  capacity?: number;
  pricePerEvent?: number;
  policies?: {
    minAdvanceBookingDays?: number;
    cancellationPolicy?: 'full_refund' | 'partial_refund' | 'no_refund';
    checkInTime?: string;
    checkOutTime?: string;
    securityDeposit?: number;
    specialTerms?: string;
  };
} | null;

type OrganizerProfileApi = {
  _id: string;
  businessName: string;
  businessDescription?: string;
  specialties?: string[];
  yearsOfExperience?: string;
  city?: string;
  address?: string;
  rating?: number;
  reviewCount?: number;
  totalBookings?: number;
  totalRevenue?: number;
  isVerified?: boolean;
  isKYCSubmitted?: boolean;
  isKYCApproved?: boolean;
  commissionRate?: number;
  subscriptionPlan?: string;
  joinedAt?: string;
  bankAccount?: {
    ifsc?: string;
    bankName?: string;
    accountHolderName?: string;
    last4?: string;
  };
  user?: MaybePopulatedUser;
};

type BookingApi = {
  _id: string;
  bookingRef: string;
  customer: string | MaybePopulatedUser;
  organizer: string | MaybePopulatedUser;
  venue: string | MaybePopulatedVenue;
  eventType: string;
  eventDate: string;
  eventTime?: string;
  guestCount: number;
  specialRequests?: string;
  status: 'pending_approval' | 'confirmed' | 'cancelled' | 'completed';
  createdAt: string;
  pricing: {
    totalAmount: number;
    venueCharge?: number;
    platformCommission: number;
    organizerPayout: number;
  };
  payment: {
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
  totalBookings?: number;
  totalRevenue?: number;
  status: 'active' | 'inactive' | 'under_review' | 'rejected';
  rejectionReason?: string;
  availability?: {
    blockedDates?: string[];
    bookedDates?: string[];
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

type EventApi = {
  _id: string;
  venue?: string;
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
  totalRevenue?: number;
  status: 'draft' | 'published' | 'paused' | 'completed' | 'cancelled';
  isFeatured?: boolean;
  tags?: string[];
  ageRestriction?: boolean;
  dresscode?: string;
  reviewCount?: number;
  rating?: number;
  ticketTypes: Array<{
    name: string;
    price: number;
    totalSeats: number;
    soldSeats: number;
    available?: boolean;
  }>;
};

type ReviewApi = {
  _id: string;
  customer?: MaybePopulatedUser;
  rating: number;
  text: string;
  createdAt: string;
  entityType: 'venue' | 'event';
  organizerReply?: {
    text?: string;
  };
  venue?: string | VenueApi;
  publicEvent?: string | EventApi;
};

type EnquiryApi = {
  _id: string;
  customer?: MaybePopulatedUser;
  venue?: MaybePopulatedVenue;
  eventType: string;
  preferredDate?: string;
  guestCount?: number;
  budgetMin?: number;
  budgetMax?: number;
  message: string;
  status: 'new' | 'replied' | 'closed';
  createdAt: string;
  replies?: Array<{
    senderRole: 'customer' | 'organizer';
    message: string;
    sentAt: string;
  }>;
};

type NotificationApi = {
  _id: string;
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

type PayoutApi = {
  _id: string;
  period?: string;
  grossRevenue: number;
  platformCommission: number;
  netPayout: number;
  status: 'upcoming' | 'processing' | 'paid';
  paidAt?: string;
  createdAt: string;
  bankSnapshot?: {
    bankName?: string;
    last4?: string;
  };
};

type DashboardResponse = {
  stats: {
    totalRevenue: number;
    totalBookings: number;
    avgRating: number;
    totalCustomers: number;
  };
  pendingBookings: BookingApi[];
  recentBookings: BookingApi[];
  newEnquiries: EnquiryApi[];
  processingPayouts: PayoutApi[];
  revenueChart: AnalyticsData[];
  activeVenues: VenueApi[];
  recentReviews: ReviewApi[];
};

type AnalyticsResponse = {
  summary: {
    totalRevenue: number;
    totalBookings: number;
    commissionPaid: number;
    avgRating: number;
  };
  revenueByMonth: AnalyticsData[];
  bookingTrend: Array<{
    month: string;
    count: number;
  }>;
  topVenues: Array<{
    venue: VenueApi;
    bookings: number;
    revenue: number;
    rating?: number;
  }>;
  eventTypeBreakdown: Array<{
    type: string;
    percentage: number;
    revenue: number;
  }>;
  customerInsights: {
    repeatRate: number;
    avgGroupSize: number;
    avgLeadTime: number;
  };
  commissionSummary: {
    gross: number;
    commission: number;
    net: number;
  };
};

export type OrganizerAccount = {
  user: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    city: string;
    profileImage: string;
  };
  profile: {
    id: string;
    businessName: string;
    businessDescription: string;
    specialties: string[];
    yearsOfExperience: string;
    city: string;
    address: string;
    rating: number;
    reviewCount: number;
    totalBookings: number;
    totalRevenue: number;
    isVerified: boolean;
    isKYCApproved: boolean;
    isKYCSubmitted: boolean;
    commissionRate: number;
    subscriptionPlan: string;
    joinedAt: string;
    bankAccount: {
      ifsc: string;
      bankName: string;
      accountHolderName: string;
      last4: string;
    };
  };
  preferences: {
    currency?: string;
    language?: string;
    notifications?: boolean;
    appearance?: string;
  };
};

export type OrganizerDashboard = DashboardResponse & {
  pendingBookingsUi: OrganizerBooking[];
  recentBookingsUi: OrganizerBooking[];
  activeVenuesUi: VenueListing[];
  recentReviewsUi: OrganizerReview[];
};

export type VenueDetail = VenueApi & {
  reviews: OrganizerReview[];
  upcomingBookings: OrganizerBooking[];
};

export type EventDetail = EventApi & {
  reviews: OrganizerReview[];
};

export type BookingDetail = BookingApi;
export type EnquiryDetail = EnquiryApi;

export type VenueFormPayload = {
  name: string;
  description?: string;
  city: string;
  address: string;
  coverImage?: string;
  images?: string[];
  capacity: number;
  pricePerEvent: number;
  eventTypes: string[];
  amenities: string[];
  tags?: string[];
  policies?: {
    minAdvanceBookingDays?: number;
    cancellationPolicy?: 'full_refund' | 'partial_refund' | 'no_refund';
    checkInTime?: string;
    checkOutTime?: string;
    securityDeposit?: number;
    specialTerms?: string;
  };
};

export type EventFormPayload = {
  venue?: string;
  title: string;
  description?: string;
  category:
    | 'Concert'
    | 'Food Festival'
    | 'Comedy Show'
    | 'Cultural Show'
    | 'DJ Night'
    | 'Buffet Night'
    | 'Conference'
    | 'New Year Party'
    | 'Sunburn Party'
    | 'Other';
  coverImage?: string;
  images?: string[];
  date: string;
  startTime: string;
  endTime?: string;
  city: string;
  venueName?: string;
  venueAddress?: string;
  ticketTypes: Array<{
    name: string;
    price: number;
    totalSeats: number;
    soldSeats?: number;
    available?: boolean;
  }>;
  status?: 'draft' | 'published' | 'paused' | 'completed' | 'cancelled';
  tags?: string[];
  ageRestriction?: boolean;
  dresscode?: string;
};

const PLACEHOLDER_IMAGE = 'https://images.unsplash.com/photo-1511578314322-379afb476865?q=80&w=2070&auto=format&fit=crop';

const currency = (value: number) => `₹${Math.round(value).toLocaleString('en-IN')}`;

const formatShortDate = (value?: string) =>
  value
    ? new Date(value).toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      })
    : '';

const formatDateTime = (date?: string, time?: string) => {
  if (!date) return time || '';
  const base = formatShortDate(date);
  return time ? `${base} · ${time}` : base;
};

const initialsFromUser = (user?: MaybePopulatedUser) =>
  `${user?.firstName?.[0] || ''}${user?.lastName?.[0] || ''}`.trim().toUpperCase() || 'EM';

const bookingStatusLabel = (status: BookingApi['status']) => {
  switch (status) {
    case 'pending_approval':
      return 'Pending Approval';
    case 'confirmed':
      return 'Confirmed';
    case 'completed':
      return 'Completed';
    case 'cancelled':
      return 'Cancelled';
    default:
      return status;
  }
};

const venueStatusLabel = (status: VenueApi['status']) => {
  switch (status) {
    case 'active':
      return 'Active';
    case 'inactive':
      return 'Inactive';
    case 'under_review':
      return 'Under Review';
    case 'rejected':
      return 'Rejected';
    default:
      return status;
  }
};

const eventStatusLabel = (status: EventApi['status']) => {
  switch (status) {
    case 'draft':
      return 'Draft';
    case 'published':
      return 'Published';
    case 'paused':
      return 'Paused';
    case 'completed':
      return 'Completed';
    case 'cancelled':
      return 'Cancelled';
    default:
      return status;
  }
};

const enquiryStatusLabel = (status: EnquiryApi['status']) => {
  switch (status) {
    case 'new':
      return 'New';
    case 'replied':
      return 'Replied';
    case 'closed':
      return 'Closed';
    default:
      return status;
  }
};

const payoutStatusLabel = (status: PayoutApi['status']) => {
  switch (status) {
    case 'paid':
      return 'Paid';
    case 'processing':
      return 'Processing';
    case 'upcoming':
      return 'Upcoming';
    default:
      return status;
  }
};

const venueNameFromBooking = (venue: BookingApi['venue']) =>
  typeof venue === 'string' ? 'Venue' : venue?.name || 'Venue';

const eventVenueLabel = (event: EventApi) => event.venueName || 'Venue TBA';

const mapBooking = (booking: BookingApi): OrganizerBooking => {
  const customer =
    typeof booking.customer === 'string' ? undefined : booking.customer;

  return {
    id: booking._id,
    customerName: `${customer?.firstName || 'Customer'} ${customer?.lastName || ''}`.trim(),
    customerAvatar: initialsFromUser(customer),
    venueName: venueNameFromBooking(booking.venue),
    eventType: booking.eventType,
    eventDate: formatShortDate(booking.eventDate),
    guestCount: booking.guestCount,
    totalAmount: booking.pricing.totalAmount,
    advancePaid: booking.payment.advancePaid,
    balanceDue: booking.payment.balanceDue,
    status: bookingStatusLabel(booking.status) as OrganizerBooking['status'],
    createdAt: booking.createdAt,
    specialRequests: booking.specialRequests || '',
    contactNumber: customer?.phone || '',
  };
};

const mapVenue = (venue: VenueApi): VenueListing => ({
  id: venue._id,
  name: venue.name,
  city: venue.city,
  coverImage: venue.coverImage || PLACEHOLDER_IMAGE,
  images: venue.images || [],
  capacity: venue.capacity,
  pricePerEvent: venue.pricePerEvent,
  eventTypes: venue.eventTypes || [],
  rating: venue.rating || 0,
  reviewCount: venue.reviewCount || 0,
  status: venueStatusLabel(venue.status) as VenueListing['status'],
  rejectionReason: venue.rejectionReason,
  totalBookings: venue.totalBookings || 0,
  totalRevenue: venue.totalRevenue || 0,
  description: venue.description || '',
  amenities: venue.amenities || [],
});

const mapEvent = (event: EventApi): PublicEventListing => ({
  id: event._id,
  title: event.title,
  venue: eventVenueLabel(event),
  coverImage: event.coverImage || PLACEHOLDER_IMAGE,
  date: formatShortDate(event.date),
  time: event.startTime,
  category: event.category,
  ticketTypes: event.ticketTypes,
  totalRevenue: event.totalRevenue || 0,
  status: eventStatusLabel(event.status) as PublicEventListing['status'],
  description: event.description || '',
});

const mapReview = (review: ReviewApi): OrganizerReview => {
  const customerName = `${review.customer?.firstName || 'Customer'} ${review.customer?.lastName || ''}`.trim();
  const venueName =
    typeof review.venue === 'object' && review.venue
      ? review.venue.name || 'Venue'
      : typeof review.publicEvent === 'object' && review.publicEvent
        ? review.publicEvent.title
        : review.entityType === 'event'
          ? 'Public Event'
          : 'Venue';

  return {
    id: review._id,
    customerName,
    initials: initialsFromUser(review.customer),
    rating: review.rating,
    date: review.createdAt,
    venueName,
    eventType: review.entityType === 'event' ? 'Event' : 'Venue Booking',
    text: review.text,
    organizerReply: review.organizerReply?.text || null,
  };
};

const mapEnquiry = (enquiry: EnquiryApi): OrganizerEnquiry => ({
  id: enquiry._id,
  customerName: `${enquiry.customer?.firstName || 'Customer'} ${enquiry.customer?.lastName || ''}`.trim(),
  eventType: enquiry.eventType,
  preferredDate: formatShortDate(enquiry.preferredDate),
  guestCount: enquiry.guestCount || 0,
  budget:
    enquiry.budgetMin || enquiry.budgetMax
      ? `${currency(enquiry.budgetMin || 0)} - ${currency(enquiry.budgetMax || 0)}`
      : 'Flexible',
  message: enquiry.message,
  receivedAt: enquiry.createdAt,
  status: enquiryStatusLabel(enquiry.status) as OrganizerEnquiry['status'],
});

const mapNotification = (notification: NotificationApi): OrganizerNotification => ({
  id: notification._id,
  type:
    notification.type === 'enquiry_replied'
      ? 'new_enquiry'
      : notification.type === 'booking_confirmed'
        ? 'new_booking'
      : notification.type === 'ticket_purchased'
        ? 'promo'
        : notification.type,
  title: notification.title,
  message: notification.message,
  timestamp: notification.createdAt,
  isRead: notification.isRead,
  actionRoute: notification.actionRoute || '/organizer/dashboard',
});

const mapPayout = (payout: PayoutApi): OrganizerPayout => ({
  id: payout._id,
  period: payout.period || 'Payout',
  grossRevenue: payout.grossRevenue,
  platformCommission: payout.platformCommission,
  netPayout: payout.netPayout,
  status: payoutStatusLabel(payout.status) as OrganizerPayout['status'],
  payoutDate: payout.paidAt || payout.createdAt,
  bankLast4: payout.bankSnapshot?.last4 || '----',
});

export const getOrganizerAccount = async (): Promise<OrganizerAccount> => {
  const response = await apiRequest<{
    user: {
      _id: string;
      firstName: string;
      lastName: string;
      email: string;
      phone: string;
      city?: string;
      profileImage?: string;
      preferences?: OrganizerAccount['preferences'];
    };
    organizerProfile?: OrganizerProfileApi | null;
  }>('/users/me');

  const { user, organizerProfile } = response.data;

  return {
    user: {
      id: user._id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      phone: user.phone,
      city: user.city || '',
      profileImage: user.profileImage || '',
    },
    profile: {
      id: organizerProfile?._id || '',
      businessName: organizerProfile?.businessName || '',
      businessDescription: organizerProfile?.businessDescription || '',
      specialties: organizerProfile?.specialties || [],
      yearsOfExperience: organizerProfile?.yearsOfExperience || '',
      city: organizerProfile?.city || user.city || '',
      address: organizerProfile?.address || '',
      rating: organizerProfile?.rating || 0,
      reviewCount: organizerProfile?.reviewCount || 0,
      totalBookings: organizerProfile?.totalBookings || 0,
      totalRevenue: organizerProfile?.totalRevenue || 0,
      isVerified: Boolean(organizerProfile?.isVerified),
      isKYCApproved: Boolean(organizerProfile?.isKYCApproved),
      isKYCSubmitted: Boolean(organizerProfile?.isKYCSubmitted),
      commissionRate: organizerProfile?.commissionRate || 12,
      subscriptionPlan: organizerProfile?.subscriptionPlan || 'Verified Partner',
      joinedAt: organizerProfile?.joinedAt || '',
      bankAccount: {
        ifsc: organizerProfile?.bankAccount?.ifsc || '',
        bankName: organizerProfile?.bankAccount?.bankName || '',
        accountHolderName: organizerProfile?.bankAccount?.accountHolderName || '',
        last4: organizerProfile?.bankAccount?.last4 || '',
      },
    },
    preferences: user.preferences || {},
  };
};

export const updateOrganizerAccount = async (payload: {
  firstName: string;
  lastName: string;
  phone: string;
  city: string;
  profileImage?: string;
  businessName: string;
  businessDescription?: string;
  specialties: string[];
  yearsOfExperience?: string;
  address?: string;
}) => {
  await Promise.all([
    apiRequest('/users/me', {
      method: 'PATCH',
      body: {
        firstName: payload.firstName,
        lastName: payload.lastName,
        phone: payload.phone,
        city: payload.city,
        profileImage: payload.profileImage,
      },
    }),
    apiRequest('/organizer/profile', {
      method: 'PATCH',
      body: {
        businessName: payload.businessName,
        businessDescription: payload.businessDescription,
        specialties: payload.specialties,
        yearsOfExperience: payload.yearsOfExperience,
        city: payload.city,
        address: payload.address,
      },
    }),
  ]);

  return getOrganizerAccount();
};

export const updateOrganizerPreferences = async (payload: OrganizerAccount['preferences']) => {
  await apiRequest('/users/me/preferences', {
    method: 'PATCH',
    body: payload,
  });
};

export const updateOrganizerBankAccount = async (payload: {
  accountNumber: string;
  ifsc: string;
  bankName: string;
  accountHolderName: string;
}) => {
  await apiRequest('/payouts/bank-account', {
    method: 'PATCH',
    body: payload,
  });
};

export const getOrganizerDashboard = async (): Promise<OrganizerDashboard> => {
  const response = await apiRequest<DashboardResponse>('/organizer/dashboard');
  return {
    ...response.data,
    pendingBookingsUi: response.data.pendingBookings.map(mapBooking),
    recentBookingsUi: response.data.recentBookings.map(mapBooking),
    activeVenuesUi: response.data.activeVenues.map(mapVenue),
    recentReviewsUi: response.data.recentReviews.map(mapReview),
  };
};

export const getOrganizerAnalytics = async (period: '1m' | '3m' | '6m' | '1y' = '6m') => {
  const response = await apiRequest<AnalyticsResponse>(`/organizer/analytics?period=${period}`);
  return response.data;
};

export const getOrganizerBookings = async (filters?: { status?: string; venueId?: string }) => {
  const params = new URLSearchParams();
  if (filters?.status && filters.status !== 'All') {
    params.set(
      'status',
      filters.status === 'Pending Approval'
        ? 'pending_approval'
        : filters.status.toLowerCase(),
    );
  }
  if (filters?.venueId) {
    params.set('venueId', filters.venueId);
  }

  const response = await apiRequest<{ bookings: BookingApi[] }>(
    `/bookings/organizer/all${params.toString() ? `?${params.toString()}` : ''}`,
  );

  return response.data.bookings;
};

export const getOrganizerBooking = async (id: string) => {
  const response = await apiRequest<{ booking: BookingApi }>(`/bookings/${id}`);
  return response.data.booking;
};

export const confirmOrganizerBooking = async (id: string) => {
  const response = await apiRequest<{ booking: BookingApi }>(`/bookings/${id}/confirm`, {
    method: 'PATCH',
  });
  return response.data.booking;
};

export const declineOrganizerBooking = async (id: string, reason: string) => {
  const response = await apiRequest<{ booking: BookingApi }>(`/bookings/${id}/decline`, {
    method: 'PATCH',
    body: { reason },
  });
  return response.data.booking;
};

export const completeOrganizerBooking = async (id: string) => {
  const response = await apiRequest<{ booking: BookingApi }>(`/bookings/${id}/complete`, {
    method: 'PATCH',
  });
  return response.data.booking;
};

export const cancelOrganizerBooking = async (id: string, reason: string) => {
  const response = await apiRequest<{ booking: BookingApi }>(`/bookings/${id}/cancel`, {
    method: 'PATCH',
    body: { reason },
  });
  return response.data.booking;
};

export const getOrganizerVenues = async () => {
  const response = await apiRequest<{ venues: VenueApi[] }>('/venues/organizer/my-venues');
  return response.data.venues;
};

export const getOrganizerVenue = async (id: string): Promise<VenueDetail> => {
  const [venueResponse, reviewsResponse, bookingsResponse] = await Promise.all([
    apiRequest<{ venue: VenueApi }>(`/venues/${id}`),
    apiRequest<{ reviews: ReviewApi[] }>(`/reviews/venue/${id}`),
    getOrganizerBookings({ venueId: id }),
  ]);

  return {
    ...venueResponse.data.venue,
    reviews: reviewsResponse.data.reviews.map(mapReview),
    upcomingBookings: bookingsResponse
      .filter((booking) => booking.status === 'confirmed')
      .slice(0, 3)
      .map(mapBooking),
  };
};

export const createOrganizerVenue = async (payload: VenueFormPayload) => {
  const response = await apiRequest<{ venue: VenueApi }>('/venues', {
    method: 'POST',
    body: payload,
  });
  return response.data.venue;
};

export const updateOrganizerVenue = async (id: string, payload: Partial<VenueFormPayload>) => {
  const response = await apiRequest<{ venue: VenueApi }>(`/venues/${id}`, {
    method: 'PATCH',
    body: payload,
  });
  return response.data.venue;
};

export const toggleOrganizerVenueStatus = async (id: string) => {
  const response = await apiRequest<{ venue: VenueApi }>(`/venues/${id}/status`, {
    method: 'PATCH',
  });
  return response.data.venue;
};

export const updateOrganizerVenueAvailability = async (
  id: string,
  payload: {
    blockedDates: string[];
    bookedDates: string[];
  },
) => {
  const response = await apiRequest<{ venue: VenueApi }>(`/venues/${id}/availability`, {
    method: 'PATCH',
    body: payload,
  });
  return response.data.venue;
};

export const getOrganizerEvents = async () => {
  const response = await apiRequest<{ events: EventApi[] }>('/events/organizer/my-events');
  return response.data.events;
};

export const getOrganizerEvent = async (id: string): Promise<EventDetail> => {
  const [eventResponse, reviewsResponse] = await Promise.all([
    apiRequest<{ event: EventApi }>(`/events/${id}`),
    apiRequest<{ reviews: ReviewApi[] }>(`/reviews/event/${id}`),
  ]);

  return {
    ...eventResponse.data.event,
    reviews: reviewsResponse.data.reviews.map(mapReview),
  };
};

export const createOrganizerEvent = async (payload: EventFormPayload) => {
  const response = await apiRequest<{ event: EventApi }>('/events', {
    method: 'POST',
    body: payload,
  });
  return response.data.event;
};

export const updateOrganizerEvent = async (id: string, payload: Partial<EventFormPayload>) => {
  const response = await apiRequest<{ event: EventApi }>(`/events/${id}`, {
    method: 'PATCH',
    body: payload,
  });
  return response.data.event;
};

export const toggleOrganizerEventStatus = async (id: string) => {
  const response = await apiRequest<{ event: EventApi }>(`/events/${id}/status`, {
    method: 'PATCH',
  });
  return response.data.event;
};

export const getOrganizerEnquiries = async (status?: 'New' | 'Replied' | 'Closed') => {
  const params = new URLSearchParams();
  if (status) {
    params.set('status', status.toLowerCase());
  }
  const response = await apiRequest<{ enquiries: EnquiryApi[] }>(
    `/enquiries/organizer/inbox${params.toString() ? `?${params.toString()}` : ''}`,
  );
  return response.data.enquiries;
};

export const replyToOrganizerEnquiry = async (id: string, message: string) => {
  const response = await apiRequest<{ enquiry: EnquiryApi }>(`/enquiries/${id}/reply`, {
    method: 'PATCH',
    body: { message },
  });
  return response.data.enquiry;
};

export const closeOrganizerEnquiry = async (id: string) => {
  const response = await apiRequest<{ enquiry: EnquiryApi }>(`/enquiries/${id}/close`, {
    method: 'PATCH',
  });
  return response.data.enquiry;
};

export const getOrganizerReviews = async (filters?: {
  rating?: number;
  hasReply?: boolean;
}) => {
  const params = new URLSearchParams();
  if (filters?.rating) params.set('rating', String(filters.rating));
  if (typeof filters?.hasReply === 'boolean') params.set('hasReply', String(filters.hasReply));

  const response = await apiRequest<{ reviews: ReviewApi[] }>(
    `/reviews/organizer/all${params.toString() ? `?${params.toString()}` : ''}`,
  );
  return response.data.reviews;
};

export const replyToOrganizerReview = async (id: string, text: string) => {
  const response = await apiRequest<{ review: ReviewApi }>(`/reviews/${id}/reply`, {
    method: 'PATCH',
    body: { text },
  });
  return response.data.review;
};

export const getOrganizerNotifications = async () => {
  const response = await apiRequest<{ notifications: NotificationApi[] }>('/notifications');
  return response.data.notifications;
};

export const markAllOrganizerNotificationsRead = async () => {
  await apiRequest('/notifications/read-all', {
    method: 'PATCH',
  });
};

export const markOrganizerNotificationRead = async (id: string) => {
  await apiRequest(`/notifications/${id}/read`, {
    method: 'PATCH',
  });
};

export const deleteOrganizerNotification = async (id: string) => {
  await apiRequest(`/notifications/${id}`, {
    method: 'DELETE',
  });
};

export const getOrganizerUnreadNotificationCount = async () => {
  const response = await apiRequest<{ count: number }>('/notifications/unread-count');
  return response.data.count;
};

export const getOrganizerPayouts = async () => {
  const [payoutsResponse, summaryResponse] = await Promise.all([
    apiRequest<{ payouts: PayoutApi[] }>('/payouts'),
    apiRequest<{
      totalPaid: number;
      processing: number;
      upcoming: number;
    }>('/payouts/summary'),
  ]);

  return {
    payouts: payoutsResponse.data.payouts,
    summary: summaryResponse.data,
  };
};

export const organizerMappers = {
  formatDateTime,
  currency,
  mapBooking,
  mapVenue,
  mapEvent,
  mapReview,
  mapEnquiry,
  mapNotification,
  mapPayout,
  bookingStatusLabel,
  eventStatusLabel,
  venueStatusLabel,
  enquiryStatusLabel,
  payoutStatusLabel,
};
