import React, { useCallback, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, FlatList, ActivityIndicator } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { useFocusEffect } from '@react-navigation/native';

import { Colors } from '../../constants/colors';
import { EmptyState } from '../../components/EmptyState';
import { VenueListCard } from '../../components/VenueListCard';
import { EventCard } from '../../components/EventCard';
import { getWishlist } from '../../services/customerApi';
import type { CustomerEvent, CustomerVenue } from '../../types/customer';

export default function WishlistScreen() {
  const insets = useSafeAreaInsets();
  const [activeTab, setActiveTab] = useState('Venues');
  const [savedVenues, setSavedVenues] = useState<CustomerVenue[]>([]);
  const [savedEvents, setSavedEvents] = useState<CustomerEvent[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadWishlist = useCallback(async () => {
    try {
      setError(null);
      const data = await getWishlist();
      setSavedVenues(data.venues);
      setSavedEvents(data.events);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'Unable to load wishlist.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      setIsLoading(true);
      void loadWishlist();
    }, [loadWishlist]),
  );

  return (
    <View style={[styles.container, { paddingTop: insets.top + 20 }]}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Wishlist</Text>
        <TouchableOpacity style={styles.addBtn}>
          <Feather name="plus" size={24} color={Colors.accent} />
        </TouchableOpacity>
      </View>

      {/* Tabs */}
      <View style={styles.tabs}>
        {['Saved Venues', 'Saved Events'].map((tab) => {
          const label = tab === 'Saved Venues' ? 'Venues' : 'Events';
          const isActive = activeTab === label;
          return (
            <TouchableOpacity 
              key={tab} 
              style={[styles.tab, isActive && styles.activeTab]}
              onPress={() => setActiveTab(label)}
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
            <Text style={styles.stateText}>Loading wishlist...</Text>
          </View>
        ) : error ? (
          <View style={styles.stateWrapper}>
            <Text style={styles.stateText}>{error}</Text>
          </View>
        ) : activeTab === 'Venues' ? (
          savedVenues.length > 0 ? (
            <FlatList
              data={savedVenues}
              renderItem={({ item }) => (
                <VenueListCard 
                  venue={item} 
                  onPress={() => router.push({ pathname: '/venue/[id]', params: { id: item.id } })}
                />
              )}
              contentContainerStyle={styles.list}
            />
          ) : (
            <EmptyState 
              type="wishlist"
              title="No saved venues yet"
              message="Tap the ♡ on any venue to save it here for later planning."
              buttonLabel="Explore Venues"
              onPress={() => router.push('/')}
            />
          )
        ) : (
          savedEvents.length > 0 ? (
            <FlatList
              data={savedEvents}
              renderItem={({ item }) => (
                <View style={{ marginBottom: 16 }}>
                  <EventCard 
                    event={item} 
                    onPress={() => router.push({ pathname: '/event/[id]', params: { id: item.id } })} 
                  />
                </View>
              )}
              contentContainerStyle={styles.list}
            />
          ) : (
            <EmptyState 
              type="wishlist"
              title="Nothing saved yet"
              message="Find your perfect event and save it here!"
              buttonLabel="Explore Events"
              onPress={() => router.push('/')}
            />
          )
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  headerTitle: {
    color: 'white',
    fontSize: 28,
    fontFamily: 'Outfit_700Bold',
  },
  addBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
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
