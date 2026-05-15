import React, { useCallback, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, RefreshControl, FlatList } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { useFocusEffect } from '@react-navigation/native';
import { Colors } from '../../constants/colors';
import { EmptyState } from '../../components/EmptyState';
import { VenueListCard } from '../../components/VenueListCard';
import { EventCard } from '../../components/EventCard';
import { AuthButton } from '../../components/auth/AuthButton';
import { ListSkeleton } from '../../components/SkeletonLoader';
import { wishlistService } from '../../services/wishlistService';
import type { CustomerEvent, CustomerVenue } from '../../types/customer';
import { useWishlist } from '../../contexts/WishlistContext';

type WishlistTab = 'venues' | 'events';

export default function WishlistScreen() {
  const insets = useSafeAreaInsets();
  const { isVenueWishlisted, isEventWishlisted, toggleVenue, toggleEvent, refresh: refreshWishlistIds } = useWishlist();
  const [activeTab, setActiveTab] = useState<WishlistTab>('venues');
  const [savedVenues, setSavedVenues] = useState<CustomerVenue[]>([]);
  const [savedEvents, setSavedEvents] = useState<CustomerEvent[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadWishlist = useCallback(async () => {
    try {
      setError(null);
      const data = await wishlistService.getWishlist();
      setSavedVenues(data.venues);
      setSavedEvents(data.events);
      await refreshWishlistIds();
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'Unable to load wishlist.');
    } finally {
      setIsLoading(false);
      setRefreshing(false);
    }
  }, [refreshWishlistIds]);

  useFocusEffect(
    useCallback(() => {
      setIsLoading(true);
      void loadWishlist();
    }, [loadWishlist]),
  );

  const handleRefresh = useCallback(() => {
    setRefreshing(true);
    void loadWishlist();
  }, [loadWishlist]);

  const tabs = [
    { key: 'venues' as const, label: `Saved Venues (${savedVenues.length})` },
    { key: 'events' as const, label: `Saved Events (${savedEvents.length})` },
  ];

  const renderEmpty = activeTab === 'venues'
    ? (
      <EmptyState
        title="No saved venues yet"
        message="Tap the heart on any venue to save it."
        buttonLabel="Explore Venues"
        onPress={() => router.push('/search?type=venues' as any)}
      />
    )
    : (
      <EmptyState
        title="No saved events yet"
        message="Tap the heart on any event to save it."
        buttonLabel="Explore Events"
        onPress={() => router.push('/search?type=events' as any)}
      />
    );

  return (
    <View style={[styles.container, { paddingTop: insets.top + 20 }]}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Wishlist</Text>
      </View>

      <View style={styles.tabs}>
        {tabs.map((tab) => {
          const isActive = activeTab === tab.key;
          return (
            <TouchableOpacity
              key={tab.key}
              style={[styles.tab, isActive && styles.activeTab]}
              onPress={() => setActiveTab(tab.key)}>
              <Text style={[styles.tabText, isActive && styles.activeTabText]}>{tab.label}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {isLoading ? <ListSkeleton count={4} /> : null}

      {!isLoading && error ? (
        <View style={styles.stateWrapper}>
          <Text style={styles.stateText}>{error}</Text>
          <AuthButton label="Try Again" onPress={() => void loadWishlist()} variant="secondary" />
        </View>
      ) : null}

      {!isLoading && !error && activeTab === 'venues' && savedVenues.length > 0 ? (
        <FlatList
          data={savedVenues}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              tintColor={Colors.accent}
              colors={[Colors.accent]}
            />
          }
          renderItem={({ item }) => (
            <VenueListCard
              venue={item}
              isWishlisted={isVenueWishlisted(item.id)}
              onToggleWishlist={async () => {
                setSavedVenues((current) => current.filter((venue) => venue.id !== item.id));
                await toggleVenue(item.id);
              }}
              onPress={() => router.push({ pathname: '/venue/[id]' as any, params: { id: item.id } })}
            />
          )}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
        />
      ) : null}

      {!isLoading && !error && activeTab === 'events' && savedEvents.length > 0 ? (
        <FlatList
          data={savedEvents}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              tintColor={Colors.accent}
              colors={[Colors.accent]}
            />
          }
          renderItem={({ item }) => (
            <View style={styles.eventWrap}>
              <EventCard
                event={item}
                isWishlisted={isEventWishlisted(item.id)}
                onToggleWishlist={async () => {
                  setSavedEvents((current) => current.filter((event) => event.id !== item.id));
                  await toggleEvent(item.id);
                }}
                onPress={() => router.push({ pathname: '/event/[id]' as any, params: { id: item.id } })}
              />
            </View>
          )}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
        />
      ) : null}

      {!isLoading &&
      !error &&
      ((activeTab === 'venues' && savedVenues.length === 0) || (activeTab === 'events' && savedEvents.length === 0))
        ? renderEmpty
        : null}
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
    fontSize: 14,
    fontFamily: 'Inter_600SemiBold',
  },
  activeTabText: {
    color: 'white',
  },
  list: {
    padding: 16,
    paddingBottom: 32,
  },
  eventWrap: {
    marginBottom: 16,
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
});
