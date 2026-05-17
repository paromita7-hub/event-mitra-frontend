import React, { useCallback, useMemo, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, RefreshControl, FlatList, Modal } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { useFocusEffect } from '@react-navigation/native';
import { Colors } from '../../constants/colors';
import { EmptyState } from '../../components/EmptyState';
import { BookingCard } from '../../components/BookingCard';
import { AuthButton } from '../../components/auth/AuthButton';
import { ListSkeleton } from '../../components/SkeletonLoader';
import { bookingService } from '../../services/bookingService';
import type { CustomerBooking } from '../../types/customer';
import { formatCurrency } from '../../utils/format';
import { useToast } from '../../contexts/ToastContext';

type BookingTab = 'Upcoming' | 'Past' | 'Cancelled';

export default function BookingsScreen() {
  const insets = useSafeAreaInsets();
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState<BookingTab>('Upcoming');
  const [bookingsByTab, setBookingsByTab] = useState<Record<BookingTab, CustomerBooking[]>>({
    Upcoming: [],
    Past: [],
    Cancelled: [],
  });
  const [pageByTab, setPageByTab] = useState<Record<BookingTab, number>>({
    Upcoming: 1,
    Past: 1,
    Cancelled: 1,
  });
  const [hasNextByTab, setHasNextByTab] = useState<Record<BookingTab, boolean>>({
    Upcoming: false,
    Past: false,
    Cancelled: false,
  });
  const [loadingByTab, setLoadingByTab] = useState<Record<BookingTab, boolean>>({
    Upcoming: true,
    Past: false,
    Cancelled: false,
  });
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [cancelTarget, setCancelTarget] = useState<CustomerBooking | null>(null);
  const [isCancelling, setIsCancelling] = useState(false);

  const loadBookings = useCallback(async (tab: BookingTab, page = 1, append = false) => {
    try {
      setError(null);
      setLoadingByTab((current) => ({ ...current, [tab]: true }));
      const result = await bookingService.getMyBookings({ page, limit: 30 });
      const filtered = result.bookings.filter((booking) => {
        if (tab === 'Upcoming') {
          return booking.status === 'confirmed' || booking.status === 'pending_approval';
        }
        if (tab === 'Past') {
          return booking.status === 'completed';
        }
        return booking.status === 'cancelled';
      });

      setBookingsByTab((current) => ({
        ...current,
        [tab]: append ? [...current[tab], ...filtered] : filtered,
      }));
      setPageByTab((current) => ({ ...current, [tab]: page }));
      setHasNextByTab((current) => ({ ...current, [tab]: Boolean(result.pagination?.hasNext) }));
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'Unable to load bookings.');
    } finally {
      setLoadingByTab((current) => ({ ...current, [tab]: false }));
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      if (bookingsByTab[activeTab].length === 0) {
        void loadBookings(activeTab);
      }
    }, [activeTab, bookingsByTab, loadBookings]),
  );

  const currentBookings = useMemo(() => bookingsByTab[activeTab], [activeTab, bookingsByTab]);
  const isLoading = loadingByTab[activeTab];

  const handleCancel = useCallback((booking: CustomerBooking) => {
    setCancelTarget(booking);
  }, []);

  const confirmCancel = useCallback(async () => {
    if (!cancelTarget) return;

    try {
      setIsCancelling(true);
      await bookingService.cancelBooking(cancelTarget.id, 'Customer requested');
      showToast('Booking cancelled', 'success');
      await Promise.all([
        loadBookings('Upcoming'),
        loadBookings('Past'),
        loadBookings('Cancelled'),
      ]);
    } finally {
      setIsCancelling(false);
      setCancelTarget(null);
    }
  }, [cancelTarget, loadBookings, showToast]);

  return (
    <View style={[styles.container, { paddingTop: insets.top + 20 }]}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>My Bookings</Text>
      </View>

      <View style={styles.tabs}>
        {(['Upcoming', 'Past', 'Cancelled'] as BookingTab[]).map((tab) => {
          const isActive = activeTab === tab;
          return (
            <TouchableOpacity
              key={tab}
              style={[styles.tab, isActive && styles.activeTab]}
              onPress={() => {
                setActiveTab(tab);
                if (bookingsByTab[tab].length === 0) void loadBookings(tab);
              }}>
              <Text style={[styles.tabText, isActive && styles.activeTabText]}>{tab}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {isLoading ? <ListSkeleton count={4} /> : null}

      {!isLoading && error ? (
        <View style={styles.stateWrapper}>
          <Text style={styles.stateText}>{error}</Text>
          <AuthButton label="Try Again" onPress={() => void loadBookings(activeTab)} variant="secondary" />
        </View>
      ) : null}

      {!isLoading && !error && currentBookings.length > 0 ? (
        <FlatList
          data={currentBookings}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => {
                setRefreshing(true);
                void loadBookings(activeTab, 1, false);
              }}
              tintColor={Colors.accent}
              colors={[Colors.accent]}
            />
          }
          onEndReached={() => {
            if (hasNextByTab[activeTab] && !loadingByTab[activeTab]) {
              void loadBookings(activeTab, pageByTab[activeTab] + 1, true);
            }
          }}
          onEndReachedThreshold={0.3}
          renderItem={({ item }) => (
            <View style={styles.cardWrap}>
              <TouchableOpacity onPress={() => router.push(`/booking/${item.id}` as any)}>
                <BookingCard booking={item} onViewDetails={() => router.push(`/booking/${item.id}` as any)} />
              </TouchableOpacity>
              {activeTab === 'Upcoming' && item.status === 'confirmed' ? (
                <TouchableOpacity onPress={() => handleCancel(item)}>
                  <Text style={styles.cancelText}>Cancel Booking</Text>
                </TouchableOpacity>
              ) : null}
              {activeTab === 'Past' && item.status === 'completed' ? (
                <TouchableOpacity
                  onPress={() => router.push(`/venue/${item.venueId}/reviews?bookingId=${item.id}&write=true` as any)}>
                  <Text style={styles.reviewText}>Write a Review</Text>
                </TouchableOpacity>
              ) : null}
            </View>
          )}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
        />
      ) : null}

      {!isLoading && !error && currentBookings.length === 0 ? (
        <EmptyState
          type="bookings"
          title={`No ${activeTab.toLowerCase()} bookings`}
          message={
            activeTab === 'Upcoming'
              ? 'You have no upcoming events right now.'
              : activeTab === 'Past'
                ? 'No past bookings yet.'
                : 'No cancelled bookings.'
          }
          buttonLabel={activeTab === 'Upcoming' ? 'Explore venues' : undefined}
          onPress={activeTab === 'Upcoming' ? () => router.push('/search?type=venues' as any) : undefined}
        />
      ) : null}

      <Modal
        visible={Boolean(cancelTarget)}
        transparent
        animationType="fade"
        onRequestClose={() => setCancelTarget(null)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Cancel booking?</Text>
            <Text style={styles.modalSubtitle}>
              Refund estimate:{' '}
              {formatCurrency(cancelTarget?.cancellation?.refundAmount || cancelTarget?.payment?.advancePaid || 0)}
            </Text>
            <View style={styles.modalActions}>
              <AuthButton
                label="Keep Booking"
                variant="secondary"
                onPress={() => setCancelTarget(null)}
                style={styles.modalBtn}
              />
              <AuthButton
                label={isCancelling ? 'Cancelling...' : 'Cancel Booking'}
                onPress={() => void confirmCancel()}
                loading={isCancelling}
                style={[styles.modalBtn, styles.modalDangerBtn]}
              />
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.bg,
  },
  header: {
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  headerTitle: {
    color: 'white',
    fontSize: 28,
    fontFamily: 'Outfit_700Bold',
  },
  tabs: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.05)',
  },
  tab: {
    paddingVertical: 12,
    marginRight: 24,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  activeTab: {
    borderBottomColor: Colors.accent,
  },
  tabText: {
    color: Colors.textSecondary,
    fontSize: 16,
    fontFamily: 'Inter_600SemiBold',
  },
  activeTabText: {
    color: 'white',
  },
  list: {
    padding: 16,
    paddingBottom: 32,
  },
  cardWrap: {
    marginBottom: 12,
  },
  cancelText: {
    color: Colors.error,
    fontFamily: 'Inter_600SemiBold',
    fontSize: 13,
    marginTop: -4,
    marginLeft: 8,
  },
  reviewText: {
    color: Colors.accent,
    fontFamily: 'Inter_600SemiBold',
    fontSize: 13,
    marginTop: -4,
    marginLeft: 8,
  },
  stateWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 40,
    gap: 12,
  },
  stateText: {
    color: Colors.textSecondary,
    fontSize: 13,
    fontFamily: 'Inter_500Medium',
    textAlign: 'center',
    paddingHorizontal: 24,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.45)',
    paddingHorizontal: 24,
  },
  modalCard: {
    width: '100%',
    backgroundColor: Colors.surface,
    borderRadius: 18,
    padding: 20,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  modalTitle: {
    color: Colors.textPrimary,
    fontFamily: 'Outfit_700Bold',
    fontSize: 20,
    marginBottom: 8,
  },
  modalSubtitle: {
    color: Colors.textSecondary,
    fontFamily: 'Inter_400Regular',
    fontSize: 13,
    marginBottom: 16,
  },
  modalActions: {
    gap: 10,
  },
  modalBtn: {
    width: '100%',
  },
  modalDangerBtn: {
    backgroundColor: Colors.error,
    borderColor: Colors.error,
  },
});
