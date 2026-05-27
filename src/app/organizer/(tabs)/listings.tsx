import React, { useCallback, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, ActivityIndicator } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useFocusEffect } from '@react-navigation/native';

import { Colors } from '../../../constants/colors';
import { VenueListingCard } from '../../../components/organizer/VenueListingCard';
import { PublicEventListingCard } from '../../../components/organizer/PublicEventListingCard';
import { getOrganizerEvents, getOrganizerVenues, organizerMappers } from '../../../services/organizerApi';

import { useResponsive } from '../../../hooks/useResponsive';
import { useOrganizerTabBarInsets } from '../../../hooks/useOrganizerTabBarInsets';
import { ResponsiveContainer } from '../../../components/ResponsiveContainer';

export default function ListingsScreen() {
  const insets = useSafeAreaInsets();
  const { scrollPaddingBottom } = useOrganizerTabBarInsets();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'venues' | 'events'>('venues');
  const { isLarge, isMedium } = useResponsive();
  const [venues, setVenues] = useState<ReturnType<typeof organizerMappers.mapVenue>[]>([]);
  const [events, setEvents] = useState<ReturnType<typeof organizerMappers.mapEvent>[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadListings = useCallback(async () => {
    try {
      setError(null);
      const [venueData, eventData] = await Promise.all([getOrganizerVenues(), getOrganizerEvents()]);
      setVenues(venueData.map(organizerMappers.mapVenue));
      setEvents(eventData.map(organizerMappers.mapEvent));
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'Unable to load listings.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      setIsLoading(true);
      void loadListings();
    }, [loadListings]),
  );

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <ResponsiveContainer>
        <View style={styles.header}>
          <Text style={styles.title}>My Listings</Text>
          <TouchableOpacity 
            style={styles.addBtn}
            onPress={() => router.push(activeTab === 'venues' ? '/organizer/venue/create' as any : '/organizer/event/create' as any)}
          >
            <Feather name="plus" size={24} color="white" />
          </TouchableOpacity>
        </View>

        <View style={styles.tabContainer}>
          <TouchableOpacity 
            style={[styles.tab, activeTab === 'venues' && styles.activeTab]} 
            onPress={() => setActiveTab('venues')}
          >
            <Text style={[styles.tabText, activeTab === 'venues' && styles.activeTabText]}>Venues</Text>
            {activeTab === 'venues' && <View style={styles.activeIndicator} />}
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.tab, activeTab === 'events' && styles.activeTab]} 
            onPress={() => setActiveTab('events')}
          >
            <Text style={[styles.tabText, activeTab === 'events' && styles.activeTabText]}>Public Events</Text>
            {activeTab === 'events' && <View style={styles.activeIndicator} />}
          </TouchableOpacity>
        </View>
      </ResponsiveContainer>

      <ScrollView 
        showsVerticalScrollIndicator={false} 
        contentContainerStyle={[styles.content, { paddingBottom: scrollPaddingBottom }]}
      >
        <ResponsiveContainer>
          {isLoading ? (
            <View style={styles.centerState}>
              <ActivityIndicator color={Colors.accent} />
              <Text style={styles.stateText}>Loading your listings...</Text>
            </View>
          ) : error ? (
            <View style={styles.centerState}>
              <Text style={styles.stateTitle}>Could not load listings</Text>
              <Text style={styles.stateText}>{error}</Text>
              <TouchableOpacity style={styles.createBtn} onPress={() => {
                setIsLoading(true);
                void loadListings();
              }}>
                <Text style={styles.createBtnText}>Retry</Text>
              </TouchableOpacity>
            </View>
          ) : (
          <View style={isLarge ? styles.gridContainer : {}}>
            {activeTab === 'venues' ? (
              <>
                {venues.map(venue => (
                  <View key={venue.id} style={isLarge ? styles.gridItem : {}}>
                    <VenueListingCard 
                      venue={venue} 
                      onPress={(id) => router.push(`/organizer/venue/${id}`)}
                      onEdit={(id) => router.push(`/organizer/venue/edit/${id}` as any)}
                    />
                  </View>
                ))}
                <TouchableOpacity 
                  style={[styles.createBtn, isLarge && { width: '31%' }]}
                  onPress={() => router.push('/organizer/venue/create')}
                >
                  <Text style={styles.createBtnText}>+ Add New Venue</Text>
                </TouchableOpacity>
              </>
            ) : (
              <>
                {events.map(event => (
                  <View key={event.id} style={isLarge ? styles.gridItem : {}}>
                    <PublicEventListingCard 
                      event={event} 
                      onPress={(id) => router.push(`/organizer/event/${id}`)}
                      onEdit={(id) => router.push(`/organizer/event/edit/${id}` as any)}
                    />
                  </View>
                ))}
                <TouchableOpacity 
                  style={[styles.createBtn, isLarge && { width: '31%' }]}
                  onPress={() => router.push('/organizer/event/create')}
                >
                  <Text style={styles.createBtnText}>+ Create New Event</Text>
                </TouchableOpacity>
              </>
            )}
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
  },
  title: {
    color: 'white',
    fontSize: 28,
    fontFamily: 'Outfit_700Bold',
  },
  addBtn: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: Colors.accent,
    justifyContent: 'center',
    alignItems: 'center',
  },
  tabContainer: {
    flexDirection: 'row',
    marginBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  tab: {
    paddingVertical: 12,
    marginRight: 24,
  },
  activeTab: {},
  tabText: {
    color: Colors.textSecondary,
    fontSize: 16,
    fontFamily: 'Inter_500Medium',
  },
  activeTabText: {
    color: 'white',
    fontFamily: 'Inter_700Bold',
  },
  activeIndicator: {
    position: 'absolute',
    bottom: -1,
    left: 0,
    right: 0,
    height: 3,
    backgroundColor: Colors.accent,
    borderRadius: 2,
  },
  content: {
    paddingVertical: 20,
  },
  createBtn: {
    width: '100%',
    height: 56,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.accent,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 8,
    borderStyle: 'dashed',
  },
  createBtnText: {
    color: Colors.accent,
    fontSize: 16,
    fontFamily: 'Inter_600SemiBold',
  },
  gridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 20,
    justifyContent: 'flex-start',
  },
  gridItem: {
    width: '31%',
    minWidth: 300,
  },
  centerState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
    gap: 12,
  },
  stateTitle: {
    color: 'white',
    fontSize: 18,
    fontFamily: 'Outfit_700Bold',
  },
  stateText: {
    color: Colors.textSecondary,
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
    textAlign: 'center',
  },
});
