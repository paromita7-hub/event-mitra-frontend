import React, { useCallback, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, FlatList, ActivityIndicator } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { useFocusEffect } from '@react-navigation/native';

import { Colors } from '../../constants/colors';
import { EmptyState } from '../../components/EmptyState';
import { BookingCard } from '../../components/BookingCard';
import { getMyBookings } from '../../services/customerApi';
import type { CustomerBooking } from '../../types/customer';

export default function BookingsScreen() {
  const insets = useSafeAreaInsets();
  const [activeTab, setActiveTab] = useState('Upcoming');
  const [bookings, setBookings] = useState<CustomerBooking[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadBookings = useCallback(async () => {
    try {
      setError(null);
      const data = await getMyBookings();
      setBookings(data);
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

  const filteredBookings = bookings.filter(b => b.status === activeTab);

  return (
    <View style={[styles.container, { paddingTop: insets.top + 20 }]}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>My Bookings</Text>
      </View>

      {/* Tabs */}
      <View style={styles.tabs}>
        {['Upcoming', 'Past', 'Cancelled'].map((tab) => {
          const isActive = activeTab === tab;
          return (
            <TouchableOpacity 
              key={tab} 
              style={[styles.tab, isActive && styles.activeTab]}
              onPress={() => setActiveTab(tab)}
            >
              <Text style={[styles.tabText, isActive && styles.activeTabText]}>{tab}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <View style={styles.content}>
        {isLoading ? (
          <View style={styles.stateWrapper}>
            <ActivityIndicator color={Colors.accent} />
            <Text style={styles.stateText}>Loading bookings...</Text>
          </View>
        ) : error ? (
          <View style={styles.stateWrapper}>
            <Text style={styles.stateText}>{error}</Text>
          </View>
        ) : filteredBookings.length > 0 ? (
          <FlatList
            data={filteredBookings}
            renderItem={({ item }) => <BookingCard booking={item} />}
            contentContainerStyle={styles.list}
          />
        ) : (
          <EmptyState 
            type="bookings"
            title={`No ${activeTab.toLowerCase()} bookings`}
            message={
              activeTab === 'Upcoming' 
                ? "You haven't booked any venues yet. Start planning your special event today!" 
                : `You don't have any ${activeTab.toLowerCase()} bookings at the moment.`
            }
            buttonLabel={activeTab === 'Upcoming' ? "Find a Venue" : undefined}
            onPress={activeTab === 'Upcoming' ? () => router.push('/') : undefined}
          />
        )}
      </View>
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
  content: {
    flex: 1,
  },
  list: {
    padding: 20,
  },
  stateWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 40,
    gap: 10,
  },
  stateText: {
    color: Colors.textSecondary,
    fontSize: 13,
    fontFamily: 'Inter_500Medium',
  },
});
