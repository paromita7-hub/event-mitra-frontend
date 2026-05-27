import React, { useCallback, useMemo, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useFocusEffect } from '@react-navigation/native';

import { Colors } from '../../../constants/colors';
import { BookingRequestCard } from '../../../components/organizer/BookingRequestCard';
import { confirmOrganizerBooking, declineOrganizerBooking, getOrganizerBookings, organizerMappers } from '../../../services/organizerApi';

const FILTER_OPTIONS = ['All', 'Confirmed', 'Pending Approval', 'Completed', 'Cancelled'] as const;

import { useResponsive } from '../../../hooks/useResponsive';
import { useOrganizerTabBarInsets } from '../../../hooks/useOrganizerTabBarInsets';
import { ResponsiveContainer } from '../../../components/ResponsiveContainer';

export default function BookingsScreen() {
  const insets = useSafeAreaInsets();
  const { scrollPaddingBottom } = useOrganizerTabBarInsets();
  const router = useRouter();
  const [activeFilter, setActiveFilter] = useState<typeof FILTER_OPTIONS[number]>('All');
  const { isLarge, isSmall } = useResponsive();
  const [sortOrder, setSortOrder] = useState<'latest' | 'earliest'>('latest');
  const [venueFilter, setVenueFilter] = useState<string>('All Venues');
  const [bookings, setBookings] = useState<ReturnType<typeof organizerMappers.mapBooking>[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadBookings = useCallback(async () => {
    try {
      setError(null);
      const data = await getOrganizerBookings();
      setBookings(data.map(organizerMappers.mapBooking));
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'Unable to load bookings.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      setIsLoading(true);
      void loadBookings();
    }, [loadBookings]),
  );

  const venueOptions = useMemo(
    () => ['All Venues', ...Array.from(new Set(bookings.map((booking) => booking.venueName)))],
    [bookings],
  );

  const filteredBookings = useMemo(() => {
    const statusFiltered = activeFilter === 'All' ? bookings : bookings.filter((booking) => booking.status === activeFilter);
    const venueFiltered =
      venueFilter === 'All Venues'
        ? statusFiltered
        : statusFiltered.filter((booking) => booking.venueName === venueFilter);

    return [...venueFiltered].sort((left, right) => {
      const leftTime = new Date(left.createdAt).getTime();
      const rightTime = new Date(right.createdAt).getTime();
      return sortOrder === 'latest' ? rightTime - leftTime : leftTime - rightTime;
    });
  }, [activeFilter, bookings, sortOrder, venueFilter]);

  const handleConfirm = async (id: string) => {
    try {
      await confirmOrganizerBooking(id);
      setBookings((current) =>
        current.map((booking) =>
          booking.id === id ? { ...booking, status: 'Confirmed' } : booking,
        ),
      );
    } catch (actionError) {
      Alert.alert('Unable to confirm booking', actionError instanceof Error ? actionError.message : 'Please try again.');
    }
  };

  const handleDecline = async (id: string) => {
    try {
      await declineOrganizerBooking(id, 'Declined by organizer after review.');
      setBookings((current) =>
        current.map((booking) =>
          booking.id === id ? { ...booking, status: 'Cancelled' } : booking,
        ),
      );
    } catch (actionError) {
      Alert.alert('Unable to decline booking', actionError instanceof Error ? actionError.message : 'Please try again.');
    }
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <ResponsiveContainer>
        <View style={styles.header}>
          <Text style={styles.title}>Bookings</Text>
        </View>

        <View style={styles.filtersContainer}>
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false} 
            contentContainerStyle={styles.filtersScroll}
          >
            {FILTER_OPTIONS.map(filter => {
              const count = filter === 'All' ? bookings.length : bookings.filter(b => b.status === filter).length;
              const isActive = activeFilter === filter;
              return (
                <TouchableOpacity 
                  key={filter} 
                  style={[styles.filterPill, isActive && styles.activeFilterPill]}
                  onPress={() => setActiveFilter(filter)}
                >
                  <Text style={[styles.filterText, isActive && styles.activeFilterText]}>
                    {filter} ({count})
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        <View style={[styles.sortRow, isSmall && styles.sortRowWrap]}>
          <TouchableOpacity style={[styles.sortBtn, isSmall && styles.sortBtnFlexible]} onPress={() => setSortOrder((current) => current === 'latest' ? 'earliest' : 'latest')}>
            <Feather name="list" size={16} color={Colors.textSecondary} />
            <Text style={styles.sortBtnText}>Sort: {sortOrder === 'latest' ? 'Latest' : 'Earliest'}</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.sortBtn, isSmall && styles.sortBtnFlexible]}
            onPress={() => {
              const currentIndex = venueOptions.indexOf(venueFilter);
              const nextIndex = (currentIndex + 1) % venueOptions.length;
              setVenueFilter(venueOptions[nextIndex]);
            }}
          >
            <Feather name="filter" size={16} color={Colors.textSecondary} />
            <Text style={styles.sortBtnText}>Filter: {venueFilter}</Text>
          </TouchableOpacity>
        </View>
      </ResponsiveContainer>

      <ScrollView 
        showsVerticalScrollIndicator={false} 
        contentContainerStyle={[styles.content, { paddingBottom: scrollPaddingBottom }]}
      >
        <ResponsiveContainer>
          {isLoading ? (
            <View style={styles.emptyState}>
              <ActivityIndicator color={Colors.accent} />
              <Text style={styles.emptySubtitle}>Loading organizer bookings...</Text>
            </View>
          ) : error ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyTitle}>Could not load bookings</Text>
              <Text style={styles.emptySubtitle}>{error}</Text>
            </View>
          ) : filteredBookings.length > 0 ? (
            <View style={isLarge ? styles.gridContainer : {}}>
              {filteredBookings.map(booking => (
                <View key={booking.id} style={isLarge ? styles.gridItem : {}}>
                  <BookingRequestCard 
                    booking={booking} 
                    onPress={(id) => router.push(`/organizer/booking/${id}`)}
                    onAccept={handleConfirm}
                    onDecline={handleDecline}
                  />
                </View>
              ))}
            </View>
          ) : (
            <View style={styles.emptyState}>
              <View style={styles.emptyIcon}>
                <Feather name="calendar" size={48} color={Colors.textMuted} />
              </View>
              <Text style={styles.emptyTitle}>No Bookings Found</Text>
              <Text style={styles.emptySubtitle}>There are no bookings matching this status.</Text>
            </View>
          )}
        </ResponsiveContainer>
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
    paddingVertical: 16,
  },
  title: {
    color: 'white',
    fontSize: 28,
    fontFamily: 'Outfit_700Bold',
  },
  filtersContainer: {
    marginBottom: 12,
  },
  filtersScroll: {
    paddingHorizontal: 20,
    gap: 8,
  },
  filterPill: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 100,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: 'transparent',
  },
  activeFilterPill: {
    backgroundColor: Colors.accent,
    borderColor: Colors.accent,
  },
  filterText: {
    color: Colors.textSecondary,
    fontSize: 13,
    fontFamily: 'Inter_500Medium',
  },
  activeFilterText: {
    color: 'white',
    fontFamily: 'Inter_600SemiBold',
  },
  sortRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  sortRowWrap: {
    flexWrap: 'wrap',
  },
  sortBtnFlexible: {
    flex: 1,
    minWidth: 140,
  },
  sortBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  sortBtnText: {
    color: Colors.textSecondary,
    fontSize: 12,
    fontFamily: 'Inter_500Medium',
  },
  content: {
    paddingVertical: 20,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 60,
  },
  emptyIcon: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: Colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  emptyTitle: {
    color: 'white',
    fontSize: 20,
    fontFamily: 'Outfit_600SemiBold',
    marginBottom: 8,
  },
  emptySubtitle: {
    color: Colors.textSecondary,
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
    textAlign: 'center',
  },
  gridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
  },
  gridItem: {
    width: '48%',
    minWidth: 300,
  },
});
