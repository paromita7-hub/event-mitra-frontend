import { apiRequest, type ApiEnvelope } from './apiClient';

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

export type AdminDashboard = {
  stats: AdminDashboardStats;
  revenueChart: RevenueChartPoint[];
  recentBookings: Record<string, unknown>[];
  recentSignups: Record<string, unknown>[];
  pendingApprovals: {
    venues: Record<string, unknown>[];
    kyc: Record<string, unknown>[];
  };
  openDisputes: Record<string, unknown>[];
  topOrganizers: Record<string, unknown>[];
  topVenues: Record<string, unknown>[];
  recentActivity: Record<string, unknown>[];
};

export type AdminAnalytics = {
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
  topVenues: Array<Record<string, unknown>>;
  userGrowth: Array<{ month: string; newCustomers: number; newOrganizers: number }>;
  bookingTrend: Array<{ month: string; count: number; value: number }>;
  commissionBreakdown: { fromBookings: number; fromTickets: number; total: number };
};

export type UserFilters = {
  role?: string;
  isActive?: boolean;
  city?: string;
  search?: string;
  page?: number;
  limit?: number;
};

export type VenueFilters = {
  status?: string;
  city?: string;
  organizerId?: string;
  isFeatured?: boolean;
  search?: string;
  page?: number;
  limit?: number;
};

export type EventFilters = {
  status?: string;
  city?: string;
  category?: string;
  organizerId?: string;
  isFeatured?: boolean;
  search?: string;
  page?: number;
  limit?: number;
};

export type BookingFilters = {
  status?: string;
  organizerId?: string;
  customerId?: string;
  venueId?: string;
  page?: number;
  limit?: number;
};

export type TicketFilters = {
  status?: string;
  eventId?: string;
  organizerId?: string;
  customerId?: string;
  page?: number;
  limit?: number;
};

export type PayoutFilters = {
  status?: string;
  organizerId?: string;
  page?: number;
  limit?: number;
};

export type ReviewFilters = {
  entityType?: string;
  organizerId?: string;
  page?: number;
  limit?: number;
};

export type DisputeFilters = {
  status?: string;
  priority?: string;
  type?: string;
  page?: number;
  limit?: number;
};

export type PlatformNotificationPayload = {
  title: string;
  message: string;
  type: 'promo' | 'announcement' | 'maintenance' | 'feature';
  targetRole: 'all' | 'customer' | 'organizer';
  targetCity?: string;
  promoCode?: string;
  promoDiscount?: number;
  promoExpiresAt?: string;
};

export type PlatformSettings = {
  commissionRate: number;
  maintenanceMode: boolean;
  appVersion: string;
  supportEmail: string;
  platformName?: string;
};

const qs = (params: Record<string, string | number | boolean | undefined>) => {
  const entries = Object.entries(params).filter(([, v]) => v !== undefined && v !== '');
  if (!entries.length) return '';
  return `?${entries.map(([k, v]) => `${k}=${encodeURIComponent(String(v))}`).join('&')}`;
};

const unwrap = <T>(res: ApiEnvelope<T>) => res.data;

export const adminLogin = async (email: string, password: string) => {
  const res = await apiRequest<{
    accessToken: string;
    refreshToken: string;
    user: Record<string, unknown>;
  }>('/auth/admin-login', { method: 'POST', body: { email, password }, requiresAuth: false });
  return res.data;
};

export const getDashboard = () =>
  apiRequest<{ stats: AdminDashboardStats; revenueChart: RevenueChartPoint[]; recentBookings: Record<string, unknown>[]; recentSignups: Record<string, unknown>[]; pendingApprovals: AdminDashboard['pendingApprovals']; openDisputes: Record<string, unknown>[]; topOrganizers: Record<string, unknown>[]; topVenues: Record<string, unknown>[]; recentActivity: Record<string, unknown>[] }>('/admin/dashboard').then(unwrap);

export const getAnalytics = (period: '1m' | '3m' | '6m' | '1y' = '6m') =>
  apiRequest<AdminAnalytics>(`/admin/analytics${qs({ period })}`).then(unwrap);

export const getAllUsers = (filters: UserFilters = {}) =>
  apiRequest<{ users: Record<string, unknown>[] }>(`/admin/users${qs(filters as Record<string, string | number | boolean | undefined>)}`).then((r) => ({ users: r.data.users, pagination: r.pagination }));

export const getUserById = (id: string) =>
  apiRequest<{
    user: Record<string, unknown>;
    organizerProfile: Record<string, unknown> | null;
    bookingCount: number;
    ticketCount: number;
    reviewCount: number;
    totalSpent?: number;
    recentBookings?: Record<string, unknown>[];
    recentVenues?: Record<string, unknown>[];
    recentEvents?: Record<string, unknown>[];
    recentPayouts?: Record<string, unknown>[];
    effectiveCommissionRate?: number;
    commissionSource?: 'custom' | 'platform';
  }>(`/admin/users/${id}`).then(unwrap);

export const suspendUser = (id: string, reason: string) =>
  apiRequest<{ user: Record<string, unknown> }>(`/admin/users/${id}/suspend`, { method: 'PATCH', body: { reason } }).then(unwrap);

export const activateUser = (id: string) =>
  apiRequest<{ user: Record<string, unknown> }>(`/admin/users/${id}/activate`, { method: 'PATCH' }).then(unwrap);

export const banUser = (id: string, reason: string) =>
  apiRequest<{ user: Record<string, unknown> }>(`/admin/users/${id}/ban`, { method: 'PATCH', body: { reason } }).then(unwrap);

export const liftBan = (id: string) =>
  apiRequest<{ user: Record<string, unknown> }>(`/admin/users/${id}/lift-ban`, { method: 'PATCH' }).then(unwrap);

export const notifyUser = (id: string, title: string, message: string) =>
  apiRequest<{ success: boolean }>(`/admin/users/${id}/notify`, { method: 'POST', body: { title, message } }).then(unwrap);

export const getKYCPending = () =>
  apiRequest<{ profiles: Record<string, unknown>[] }>('/admin/kyc/pending').then((r) => r.data.profiles);

export const getKYCDetail = (id: string) =>
  apiRequest<{ profile: Record<string, unknown> }>(`/admin/kyc/${id}`).then((r) => r.data.profile);

export const approveKYC = (id: string) =>
  apiRequest<{ profile: Record<string, unknown> }>(`/admin/kyc/${id}/approve`, { method: 'PATCH' }).then(unwrap);

export const rejectKYC = (id: string, reason: string) =>
  apiRequest<{ profile: Record<string, unknown> }>(`/admin/kyc/${id}/reject`, { method: 'PATCH', body: { reason } }).then(unwrap);

export const getAllVenues = (filters: VenueFilters = {}) =>
  apiRequest<{ venues: Record<string, unknown>[] }>(`/admin/venues${qs(filters as Record<string, string | number | boolean | undefined>)}`).then((r) => ({ venues: r.data.venues, pagination: r.pagination }));

export const getVenueById = (id: string) =>
  apiRequest<{ venue: Record<string, unknown>; bookingCount: number; reviewCount: number }>(`/admin/venues/${id}`).then(unwrap);

export const approveVenue = (id: string) =>
  apiRequest<{ venue: Record<string, unknown> }>(`/admin/venues/${id}/approve`, { method: 'PATCH' }).then(unwrap);

export const rejectVenue = (id: string, reason: string) =>
  apiRequest<{ venue: Record<string, unknown> }>(`/admin/venues/${id}/reject`, { method: 'PATCH', body: { reason } }).then(unwrap);

export const featureVenue = (id: string, isFeatured: boolean, isTopPick: boolean) =>
  apiRequest<{ venue: Record<string, unknown> }>(`/admin/venues/${id}/feature`, { method: 'PATCH', body: { isFeatured, isTopPick } }).then(unwrap);

export const suspendVenue = (id: string) =>
  apiRequest<{ venue: Record<string, unknown> }>(`/admin/venues/${id}/suspend`, { method: 'PATCH' }).then(unwrap);

export const getAllEvents = (filters: EventFilters = {}) =>
  apiRequest<{ events: Record<string, unknown>[] }>(`/admin/events${qs(filters as Record<string, string | number | boolean | undefined>)}`).then((r) => ({ events: r.data.events, pagination: r.pagination }));

export const getEventById = (id: string) =>
  apiRequest<{ event: Record<string, unknown>; ticketCount: number }>(`/admin/events/${id}`).then(unwrap);

export const featureEvent = (id: string, isFeatured: boolean) =>
  apiRequest<{ event: Record<string, unknown> }>(`/admin/events/${id}/feature`, { method: 'PATCH', body: { isFeatured } }).then(unwrap);

export const pauseEvent = (id: string) =>
  apiRequest<{ event: Record<string, unknown> }>(`/admin/events/${id}/pause`, { method: 'PATCH' }).then(unwrap);

export const cancelEvent = (id: string, reason: string) =>
  apiRequest<{ event: Record<string, unknown> }>(`/admin/events/${id}/cancel`, { method: 'PATCH', body: { reason } }).then(unwrap);

export const getAllBookings = (filters: BookingFilters = {}) =>
  apiRequest<{ bookings: Record<string, unknown>[] }>(`/admin/bookings${qs(filters as Record<string, string | number | boolean | undefined>)}`).then((r) => ({ bookings: r.data.bookings, pagination: r.pagination }));

export const getBookingById = (id: string) =>
  apiRequest<{ booking: Record<string, unknown> }>(`/admin/bookings/${id}`).then(unwrap);

export const forceCancelBooking = (id: string, reason: string, refundAmount?: number) =>
  apiRequest<{ booking: Record<string, unknown> }>(`/admin/bookings/${id}/force-cancel`, { method: 'PATCH', body: { reason, refundAmount } }).then(unwrap);

export const getAllTickets = (filters: TicketFilters = {}) =>
  apiRequest<{ tickets: Record<string, unknown>[] }>(`/admin/tickets${qs(filters as Record<string, string | number | boolean | undefined>)}`).then((r) => ({ tickets: r.data.tickets, pagination: r.pagination }));

export const getTicketStats = () =>
  apiRequest<{ totalSold: number; totalRevenue: number; totalCommission: number }>('/admin/tickets/stats').then(unwrap);

export const getAllPayouts = (filters: PayoutFilters = {}) =>
  apiRequest<{ payouts: Record<string, unknown>[] }>(`/admin/payouts${qs(filters as Record<string, string | number | boolean | undefined>)}`).then((r) => ({ payouts: r.data.payouts, pagination: r.pagination }));

export const getPayoutSummary = () =>
  apiRequest<{ totalPaid: number; processing: number; upcoming: number; thisMonth: number }>('/admin/payouts/summary').then(unwrap);

export const processPayout = (id: string) =>
  apiRequest<{ payout: Record<string, unknown> }>(`/admin/payouts/${id}/process`, { method: 'PATCH' }).then(unwrap);

export const markPayoutPaid = (id: string, transactionId: string) =>
  apiRequest<{ payout: Record<string, unknown> }>(`/admin/payouts/${id}/mark-paid`, { method: 'PATCH', body: { transactionId } }).then(unwrap);

export const getAllReviews = (filters: ReviewFilters = {}) =>
  apiRequest<{ reviews: Record<string, unknown>[] }>(`/admin/reviews${qs(filters as Record<string, string | number | boolean | undefined>)}`).then((r) => ({ reviews: r.data.reviews, pagination: r.pagination }));

export const removeReview = (id: string, reason?: string) =>
  apiRequest<Record<string, never>>(`/admin/reviews/${id}/remove`, { method: 'PATCH', body: { reason } });

export const getAllDisputes = (filters: DisputeFilters = {}) =>
  apiRequest<{ disputes: Record<string, unknown>[] }>(`/admin/disputes${qs(filters as Record<string, string | number | boolean | undefined>)}`).then((r) => ({ disputes: r.data.disputes, pagination: r.pagination }));

export const getDisputeById = (id: string) =>
  apiRequest<{ dispute: Record<string, unknown> }>(`/admin/disputes/${id}`).then(unwrap);

export const sendDisputeMessage = (id: string, text: string) =>
  apiRequest<{ dispute: Record<string, unknown> }>(`/admin/disputes/${id}/message`, { method: 'POST', body: { text } }).then(unwrap);

export const resolveDispute = (id: string, resolution: string, refundAmount?: number) =>
  apiRequest<{ dispute: Record<string, unknown> }>(`/admin/disputes/${id}/resolve`, { method: 'PATCH', body: { resolution, refundAmount } }).then(unwrap);

export const closeDispute = (id: string) =>
  apiRequest<{ dispute: Record<string, unknown> }>(`/admin/disputes/${id}/close`, { method: 'PATCH' }).then(unwrap);

export const assignDispute = (id: string) =>
  apiRequest<{ dispute: Record<string, unknown> }>(`/admin/disputes/${id}/assign`, { method: 'PATCH' }).then(unwrap);

export const getPlatformNotifications = () =>
  apiRequest<{ notifications: Record<string, unknown>[] }>('/admin/platform-notifications').then((r) => r.data.notifications);

export const sendPlatformNotification = (data: PlatformNotificationPayload) =>
  apiRequest<{ notification: Record<string, unknown>; recipientCount: number }>('/admin/platform-notifications', { method: 'POST', body: data }).then(unwrap);

export type NotificationEstimate = { estimatedRecipients: number };

export const getNotificationEstimate = (targetRole: string, targetCity?: string) =>
  apiRequest<NotificationEstimate>(
    `/admin/platform-notifications/estimate${qs({ targetRole, targetCity })}`,
  ).then(unwrap);

export const deactivateNotification = (id: string) =>
  apiRequest<{ notification: Record<string, unknown> }>(`/admin/platform-notifications/${id}`, { method: 'DELETE' }).then(unwrap);

export const getSettings = () =>
  apiRequest<PlatformSettings>('/admin/settings').then(unwrap);

export const updateSettings = (data: Partial<PlatformSettings>) =>
  apiRequest<{ settings: Partial<PlatformSettings> }>('/admin/settings', { method: 'PATCH', body: data }).then(unwrap);

export const getAuditLog = (filters: { action?: string; targetType?: string; page?: number; limit?: number } = {}) =>
  apiRequest<{ logs: Record<string, unknown>[] }>(`/admin/audit-log${qs(filters)}`).then((r) => ({ logs: r.data.logs, pagination: r.pagination }));
