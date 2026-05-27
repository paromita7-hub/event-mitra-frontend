import React, { useCallback, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, useWindowDimensions, ActivityIndicator } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useFocusEffect } from '@react-navigation/native';

import { Colors } from '../../../constants/colors';
import { Logo } from '../../../components/Logo';
import { SectionHeader } from '../../../components/SectionHeader';
import { DashboardStatCard } from '../../../components/organizer/DashboardStatCard';
import { BookingRequestCard } from '../../../components/organizer/BookingRequestCard';
import { VenueListingCard } from '../../../components/organizer/VenueListingCard';
import { RevenueChart } from '../../../components/organizer/RevenueChart';
import { ReviewCard } from '../../../components/organizer/ReviewCard';
import { getOrganizerDashboard, getOrganizerUnreadNotificationCount, type OrganizerDashboard } from '../../../services/organizerApi';

import { useResponsive } from '../../../hooks/useResponsive';
import { useOrganizerTabBarInsets } from '../../../hooks/useOrganizerTabBarInsets';
import { ResponsiveContainer } from '../../../components/ResponsiveContainer';

export default function DashboardScreen() {
  const insets = useSafeAreaInsets();
  const { scrollPaddingBottom } = useOrganizerTabBarInsets();
  const router = useRouter();
  const { width } = useWindowDimensions();
  const { isLarge, isMedium } = useResponsive();
  const [dashboard, setDashboard] = useState<OrganizerDashboard | null>(null);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadDashboard = useCallback(async () => {
    try {
      setError(null);
      const [dashboardData, unread] = await Promise.all([
        getOrganizerDashboard(),
        getOrganizerUnreadNotificationCount(),
      ]);
      setDashboard(dashboardData);
      setUnreadCount(unread);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'Unable to load dashboard.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      setIsLoading(true);
      void loadDashboard();
    }, [loadDashboard]),
  );

  const compactCurrency = (value: number) =>
    new Intl.NumberFormat('en-IN', {
      notation: 'compact',
      maximumFractionDigits: 1,
    }).format(value);

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <ResponsiveContainer>
        {/* Header */}
        <View style={styles.header}>
          <Logo size="sm" />
          <TouchableOpacity 
            style={styles.notificationBtn}
            onPress={() => router.push('/organizer/notifications' as any)}
          >
            <Feather name="bell" size={24} color="white" />
            {unreadCount > 0 && <View style={styles.notifDot} />}
          </TouchableOpacity>
        </View>
      </ResponsiveContainer>

      <ScrollView 
        showsVerticalScrollIndicator={false} 
        contentContainerStyle={{ paddingBottom: scrollPaddingBottom }}
      >
        <ResponsiveContainer>
          {/* Welcome Section */}
          <View style={styles.welcomeSection}>
            <Text style={styles.greeting}>Organizer workspace</Text>
            <Text style={styles.businessName}>
              {dashboard?.activeVenues.length ? 'Live business snapshot' : 'Your business at a glance'}
            </Text>
          </View>
        </ResponsiveContainer>

        {isLoading ? (
          <View style={styles.loadingBlock}>
            <ActivityIndicator color={Colors.accent} />
            <Text style={styles.loadingText}>Loading live organizer data...</Text>
          </View>
        ) : error ? (
          <ResponsiveContainer>
            <View style={styles.errorCard}>
              <Text style={styles.errorTitle}>Dashboard unavailable</Text>
              <Text style={styles.errorText}>{error}</Text>
              <TouchableOpacity style={styles.retryBtn} onPress={() => {
                setIsLoading(true);
                void loadDashboard();
              }}>
                <Text style={styles.retryText}>Retry</Text>
              </TouchableOpacity>
            </View>
          </ResponsiveContainer>
        ) : dashboard ? (
          <>
        {/* Stats Row */}
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false} 
          contentContainerStyle={[
            styles.statsScroll, 
            (isLarge || isMedium) && { paddingHorizontal: Math.max(0, (width - 1200) / 2) + 20 }
          ]}
        >
          <View style={(isLarge || isMedium) ? styles.statsGridDesktop : styles.statsRowMobile}>
            <DashboardStatCard 
              icon="dollar-sign" 
              value={`₹${compactCurrency(dashboard.stats.totalRevenue)}`}
              label="Total Revenue" 
            />
            <DashboardStatCard 
              icon="calendar" 
              value={String(dashboard.stats.totalBookings)} 
              label="Total Bookings" 
            />
            <DashboardStatCard 
              icon="star" 
              value={dashboard.stats.avgRating.toFixed(1)} 
              label="Avg Rating" 
            />
            <DashboardStatCard 
              icon="users" 
              value={String(dashboard.stats.totalCustomers)} 
              label="Total Customers" 
            />
          </View>
        </ScrollView>

        <ResponsiveContainer>
          <View style={isLarge ? styles.desktopRow : {}}>
            {/* Left Column for Desktop */}
            <View style={isLarge ? { flex: 1.5 } : {}}>
              {/* Pending Actions */}
              <View style={styles.pendingActions}>
                <View style={styles.actionCard}>
                  <View style={styles.actionLeftBorder} />
                  <View style={styles.actionContent}>
                    <TouchableOpacity style={styles.actionRow} onPress={() => router.push('/organizer/bookings')}>
                      <View style={styles.actionIcon}>
                        <Feather name="clock" size={18} color={Colors.accent} />
                      </View>
                      <Text style={styles.actionText}>{dashboard.pendingBookings.length} bookings awaiting approval</Text>
                      <Feather name="chevron-right" size={18} color={Colors.textMuted} />
                    </TouchableOpacity>
                    
                    <View style={styles.divider} />
                    
                    <TouchableOpacity style={styles.actionRow} onPress={() => router.push('/organizer/enquiries')}>
                      <View style={styles.actionIcon}>
                        <Feather name="message-circle" size={18} color={Colors.accent} />
                      </View>
                      <Text style={styles.actionText}>{dashboard.newEnquiries.length} new enquiries received</Text>
                      <Feather name="chevron-right" size={18} color={Colors.textMuted} />
                    </TouchableOpacity>

                    <View style={styles.divider} />

                    <TouchableOpacity style={styles.actionRow} onPress={() => router.push('/organizer/payouts')}>
                      <View style={styles.actionIcon}>
                        <Feather name="dollar-sign" size={18} color={Colors.accent} />
                      </View>
                      <Text style={styles.actionText}>
                        {dashboard.processingPayouts.length} payout{dashboard.processingPayouts.length === 1 ? '' : 's'} processing
                      </Text>
                      <Feather name="chevron-right" size={18} color={Colors.textMuted} />
                    </TouchableOpacity>
                  </View>
                </View>
              </View>

              {/* My Active Listings */}
              <View style={styles.section}>
                <SectionHeader 
                  title="My Active Listings" 
                  onSeeAll={() => router.push('/organizer/listings' as any)} 
                />
                <ScrollView 
                  horizontal 
                  showsHorizontalScrollIndicator={false} 
                  contentContainerStyle={styles.listingsScroll}
                >
                  {dashboard.activeVenuesUi.map(venue => (
                    <VenueListingCard 
                      key={venue.id} 
                      venue={venue} 
                      mini 
                      onPress={(id) => router.push(`/organizer/venue/${id}`)}
                    />
                  ))}
                </ScrollView>
              </View>

              {/* Recent Booking Requests */}
              <View style={styles.section}>
                <SectionHeader 
                  title="Recent Booking Requests" 
                  onSeeAll={() => router.push('/organizer/bookings' as any)} 
                />
                <View style={styles.bookingsList}>
                  {dashboard.recentBookingsUi.slice(0, 3).map(booking => (
                    <BookingRequestCard 
                      key={booking.id} 
                      booking={booking} 
                      onPress={(id) => router.push(`/organizer/booking/${id}`)}
                    />
                  ))}
                </View>
              </View>
            </View>

            {/* Right Column for Desktop */}
            <View style={isLarge ? { flex: 1, marginLeft: 24 } : {}}>
              {/* Revenue Chart Section */}
              <View style={styles.section}>
                <Text style={styles.chartTitle}>Revenue This Month</Text>
                <View style={styles.chartContainer}>
                  <RevenueChart data={dashboard.revenueChart} />
                  <TouchableOpacity 
                    style={styles.chartFooter}
                    onPress={() => router.push('/organizer/analytics')}
                  >
                    <Text style={styles.chartLink}>View full analytics</Text>
                    <Feather name="arrow-right" size={14} color={Colors.accent} />
                  </TouchableOpacity>
                </View>
              </View>

              {/* Latest Reviews */}
              <View style={styles.section}>
                <SectionHeader 
                  title="Latest Reviews" 
                  onSeeAll={() => router.push('/organizer/reviews' as any)} 
                />
                {dashboard.recentReviewsUi.map(review => (
                  <ReviewCard key={review.id} review={review} />
                ))}
              </View>
            </View>
          </View>
        </ResponsiveContainer>
          </>
        ) : null}
      </ScrollView>
    </View>
  );
}


const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.bg,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
  },
  welcomeSection: {
    marginBottom: 20,
    marginTop: 8,
  },
  loadingBlock: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 48,
    gap: 12,
  },
  loadingText: {
    color: Colors.textSecondary,
    fontSize: 14,
    fontFamily: 'Inter_500Medium',
  },
  errorCard: {
    backgroundColor: Colors.surface,
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: 24,
  },
  errorTitle: {
    color: 'white',
    fontSize: 18,
    fontFamily: 'Outfit_700Bold',
    marginBottom: 8,
  },
  errorText: {
    color: Colors.textSecondary,
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
    marginBottom: 16,
  },
  retryBtn: {
    alignSelf: 'flex-start',
    backgroundColor: Colors.accent,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
  },
  retryText: {
    color: 'white',
    fontSize: 14,
    fontFamily: 'Inter_600SemiBold',
  },
  greeting: {
    color: Colors.textSecondary,
    fontSize: 16,
    fontFamily: 'Inter_500Medium',
  },
  businessName: {
    color: 'white',
    fontSize: 28,
    fontFamily: 'Outfit_700Bold',
    marginTop: 4,
  },
  notificationBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  notifDot: {
    position: 'absolute',
    top: 10,
    right: 12,
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: Colors.error,
    borderWidth: 2,
    borderColor: Colors.surface,
  },
  statsScroll: {
    paddingLeft: 20,
    paddingRight: 8,
    paddingVertical: 16,
  },
  pendingActions: {
    marginBottom: 24,
  },
  actionCard: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    flexDirection: 'row',
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  actionLeftBorder: {
    width: 4,
    backgroundColor: Colors.accent,
  },
  actionContent: {
    flex: 1,
    padding: 4,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    gap: 12,
  },
  actionIcon: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: 'rgba(230, 81, 0, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  actionText: {
    flex: 1,
    color: 'white',
    fontSize: 14,
    fontFamily: 'Inter_500Medium',
  },
  divider: {
    height: 1,
    backgroundColor: Colors.border,
    marginHorizontal: 12,
  },
  section: {
    marginBottom: 24,
  },
  listingsScroll: {
    paddingRight: 20,
    paddingVertical: 8,
  },
  bookingsList: {
    gap: 12,
  },
  chartTitle: {
    color: 'white',
    fontSize: 18,
    fontFamily: 'Outfit_700Bold',
    marginBottom: 16,
  },
  chartContainer: {
    backgroundColor: Colors.surface,
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  chartFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  chartLink: {
    color: Colors.accent,
    fontSize: 14,
    fontFamily: 'Inter_600SemiBold',
  },
  statsGridDesktop: {
    flexDirection: 'row',
    gap: 16,
    paddingHorizontal: 20,
  },
  statsRowMobile: {
    flexDirection: 'row',
  },
  desktopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
});
