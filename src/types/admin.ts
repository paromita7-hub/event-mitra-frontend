export type AdminUser = {
  _id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  city?: string;
  avatar?: string;
  role: 'customer' | 'organizer' | 'admin';
  isActive?: boolean;
  isBanned?: boolean;
  suspensionReason?: string;
  bannedAt?: string;
  bannedReason?: string;
  createdAt?: string;
};

export type AdminOrganizerProfile = {
  _id: string;
  businessName: string;
  isVerified?: boolean;
  isKYCSubmitted?: boolean;
  isKYCApproved?: boolean;
  commissionRate?: number;
  kycDocuments?: Array<{ type: string; url?: string; status: string }>;
  kycRejectionReason?: string;
  totalBookings?: number;
  totalRevenue?: number;
  rating?: number;
};

export type AdminDashboardStats = {
  totalUsers: number;
  totalCustomers: number;
  totalOrganizers: number;
  totalVenues: number;
  totalPublicEvents: number;
  totalBookings: number;
  totalTicketsSold: number;
  totalGrossRevenue: number;
  totalCommissionEarned: number;
  totalPayoutsPaid: number;
  pendingPayouts: number;
  openDisputes: number;
  pendingVenueApprovals: number;
  pendingKYCApprovals: number;
};

export type RevenueChartPoint = {
  month: string;
  grossRevenue: number;
  commission: number;
  payouts: number;
};

export type AdminDashboardResponse = {
  stats: AdminDashboardStats;
  revenueChart: RevenueChartPoint[];
  recentBookings: AdminBooking[];
  recentSignups: AdminUser[];
  pendingApprovals: { venues: AdminVenue[]; kyc: AdminOrganizerProfile[] };
  openDisputes: Dispute[];
  topOrganizers: Array<{ organizer: AdminOrganizerProfile; gross?: number }>;
  topVenues: AdminVenue[];
  recentActivity: AdminAuditLog[];
};

export type AdminAnalyticsResponse = {
  summary: {
    grossRevenue: number;
    commissionEarned: number;
    totalPayouts: number;
    pendingPayouts: number;
    avgBookingValue: number;
    avgTicketValue: number;
  };
  revenueByMonth: Array<{
    month: string;
    gross: number;
    commission: number;
    payouts: number;
    bookings: number;
    tickets: number;
  }>;
  revenueByCity: Array<{ city: string; gross: number; commission: number; bookingCount: number }>;
  revenueByCategory?: Array<{ category: string; gross: number; commission: number; count: number }>;
  topOrganizers: Array<Record<string, unknown>>;
  topVenues: AdminVenue[];
  userGrowth: Array<{ month: string; newCustomers: number; newOrganizers: number }>;
  bookingTrend: Array<{ month: string; count: number; value: number }>;
  commissionBreakdown: { fromBookings: number; fromTickets: number; total: number };
};

export type AdminVenue = {
  _id: string;
  name: string;
  city: string;
  address?: string;
  status: string;
  rejectionReason?: string;
  isFeatured?: boolean;
  isTopPick?: boolean;
  coverImage?: string;
  pricePerEvent?: number;
  capacity?: number;
  organizer?: AdminUser | string;
  rating?: number;
  reviewCount?: number;
};

export type AdminEvent = {
  _id: string;
  title: string;
  status: string;
  city?: string;
  category?: string;
  date?: string;
  isFeatured?: boolean;
  coverImage?: string;
  organizer?: AdminUser | string;
  totalRevenue?: number;
  ticketTypes?: Array<{ name: string; price: number; totalSeats: number; soldSeats: number }>;
};

export type AdminBooking = {
  _id: string;
  bookingRef: string;
  status: string;
  eventDate: string;
  eventType?: string;
  guestCount?: number;
  pricing?: {
    totalAmount?: number;
    platformCommission?: number;
    organizerPayout?: number;
  };
  payment?: { paymentStatus?: string; advancePaid?: number; balanceDue?: number };
  cancellation?: { reason?: string; refundAmount?: number; cancelledAt?: string };
  timeline?: Array<{ event: string; timestamp: string; actor?: string }>;
  customer?: AdminUser | string;
  organizer?: AdminUser | string;
  venue?: AdminVenue | string;
};

export type AdminTicket = {
  _id: string;
  ticketRef: string;
  status: string;
  quantity: number;
  totalAmount: number;
  platformCommission?: number;
  customer?: AdminUser | string;
  organizer?: AdminUser | string;
  publicEvent?: AdminEvent | string;
  ticketType?: { name: string; price: number };
};

export type AdminPayout = {
  _id: string;
  status: string;
  netPayout: number;
  grossRevenue?: number;
  platformCommission?: number;
  period?: string;
  paidAt?: string;
  transactionId?: string;
  organizer?: AdminUser | string;
  organizerProfile?: { businessName?: string };
};

export type AdminReview = {
  _id: string;
  rating: number;
  text: string;
  entityType: 'venue' | 'event';
  isRemoved?: boolean;
  removalReason?: string;
  customer?: AdminUser | string;
  venue?: AdminVenue | string;
  publicEvent?: AdminEvent | string;
  createdAt?: string;
};

export type DisputeMessage = {
  sender?: AdminUser | string;
  senderRole: 'customer' | 'organizer' | 'admin';
  text: string;
  sentAt?: string;
};

export type Dispute = {
  _id: string;
  disputeRef: string;
  title: string;
  description: string;
  type: string;
  status: string;
  priority: string;
  raisedBy?: AdminUser | string;
  againstUser?: AdminUser | string;
  booking?: AdminBooking | string;
  assignedTo?: string;
  adminNotes?: string;
  resolution?: { text?: string; refundAmount?: number; resolvedAt?: string };
  messages?: DisputeMessage[];
  createdAt?: string;
};

export type PlatformNotification = {
  _id: string;
  title: string;
  message: string;
  type: string;
  targetRole: string;
  targetCity?: string;
  promoCode?: string;
  recipientCount?: number;
  isActive?: boolean;
  sentAt?: string;
};

export type AdminAuditLog = {
  _id: string;
  action: string;
  targetType: string;
  targetRef?: string;
  description: string;
  ipAddress?: string;
  createdAt?: string;
  admin?: AdminUser | string;
};

export type PlatformSettings = {
  commissionRate: number;
  maintenanceMode: boolean;
  appVersion: string;
  supportEmail: string;
  termsLastUpdated?: string;
  platformName?: string;
};

export type NotificationEstimate = {
  estimatedRecipients: number;
};

export type AdminUserDetailResponse = {
  user: AdminUser;
  organizerProfile: AdminOrganizerProfile | null;
  bookingCount: number;
  ticketCount: number;
  reviewCount: number;
  totalSpent?: number;
  recentBookings?: AdminBooking[];
  recentVenues?: AdminVenue[];
  recentEvents?: AdminEvent[];
  recentPayouts?: AdminPayout[];
  effectiveCommissionRate?: number;
  commissionSource?: 'custom' | 'platform';
};

export type PaginationMeta = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
};
