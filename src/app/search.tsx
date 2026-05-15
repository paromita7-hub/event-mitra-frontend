import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, ActivityIndicator } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FlashList } from '@shopify/flash-list';

import { Colors } from '../constants/colors';
import { SearchBar } from '../components/SearchBar';
import { VenueListCard } from '../components/VenueListCard';
import { EventCard } from '../components/EventCard';
import { searchAll } from '../services/customerApi';
import type { CustomerEvent, CustomerVenue } from '../types/customer';

const FILTERS = ['All', 'Indoor', 'Outdoor', 'Budget (under ₹50K)', 'Premium', 'Top-Rated'];

export default function SearchScreen() {
  const insets = useSafeAreaInsets();
  const [query, setQuery] = useState('');
  const [venues, setVenues] = useState<CustomerVenue[]>([]);
  const [events, setEvents] = useState<CustomerEvent[]>([]);
  const [totalResults, setTotalResults] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;
    const timer = setTimeout(async () => {
      try {
        setIsLoading(true);
        setError(null);
        const data = await searchAll(query);
        if (!isMounted) return;
        setVenues(data.venues);
        setEvents(data.events);
        setTotalResults(data.totalResults);
      } catch (loadError) {
        if (isMounted) {
          setError(loadError instanceof Error ? loadError.message : 'Unable to fetch search results.');
          setVenues([]);
          setEvents([]);
          setTotalResults(0);
        }
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }, 300);

    return () => {
      isMounted = false;
      clearTimeout(timer);
    };
  }, [query]);

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Feather name="chevron-left" size={28} color="white" />
        </TouchableOpacity>
        
        <View style={styles.searchContainer}>
          <SearchBar editable placeholder="Mumbai, India" value={query} onChangeText={setQuery} />
        </View>

        <TouchableOpacity style={styles.datePill}>
          <Feather name="calendar" size={16} color={Colors.accentBlue} />
          <Text style={styles.dateText}>Add dates</Text>
        </TouchableOpacity>
      </View>

      {/* Filter Chips */}
      <View style={styles.filtersWrapper}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filtersScroll}>
          <TouchableOpacity style={styles.filterMenuBtn}>
            <Feather name="sliders" size={18} color="white" />
          </TouchableOpacity>
          {FILTERS.map((label, i) => (
            <TouchableOpacity key={i} style={[styles.filterChip, i === 0 && styles.activeFilter]}>
              <Text style={[styles.filterText, i === 0 && styles.activeFilterText]}>{label}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Results Header */}
      <View style={styles.resultsHeader}>
        <Text style={styles.resultsCount}>
          {isLoading ? 'Searching...' : `${totalResults} results`}
        </Text>
        <Feather name="info" size={12} color={Colors.textSecondary} />
      </View>

      {isLoading ? (
        <View style={styles.stateRow}>
          <ActivityIndicator color={Colors.accent} />
          <Text style={styles.stateText}>Searching...</Text>
        </View>
      ) : error ? (
        <View style={styles.stateRow}>
          <Text style={styles.stateText}>{error}</Text>
        </View>
      ) : null}

      {/* Results List */}
      <FlashList
        data={venues}
        renderItem={({ item, index }) => (
          <VenueListCard 
            venue={item} 
            highlighted={index === 0} 
            onPress={() => router.push({ pathname: '/venue/[id]', params: { id: item.id } })}
          />
        )}
        estimatedItemSize={140}
        contentContainerStyle={styles.listContent}
        ListFooterComponent={() => (
          <View style={styles.footer}>
            <View style={styles.divider} />
            <Text style={styles.footerTitle}>Public Events & Tickets</Text>
            {events.length === 0 ? (
              <Text style={styles.footerEmpty}>No upcoming events for this search.</Text>
            ) : (
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.footerEvents}>
                {events.slice(0, 4).map((event) => (
                  <EventCard key={event.id} event={event} onPress={() => router.push({ pathname: '/event/[id]', params: { id: event.id } })} />
                ))}
              </ScrollView>
            )}
          </View>
        )}
      />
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
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  backBtn: {
    marginRight: 12,
  },
  searchContainer: {
    flex: 1,
  },
  datePill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(91, 141, 239, 0.1)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 100,
    marginLeft: 12,
    borderWidth: 1,
    borderColor: 'rgba(91, 141, 239, 0.2)',
  },
  dateText: {
    color: Colors.accentBlue,
    fontSize: 12,
    fontFamily: 'Inter_600SemiBold',
    marginLeft: 6,
  },
  filtersWrapper: {
    paddingVertical: 8,
  },
  filtersScroll: {
    paddingHorizontal: 16,
    alignItems: 'center',
  },
  filterMenuBtn: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: Colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  filterChip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: Colors.surface,
    marginRight: 8,
    borderWidth: 1,
    borderColor: Colors.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  activeFilter: {
    backgroundColor: Colors.accent,
    borderColor: Colors.accent,
  },
  filterText: {
    color: 'white',
    fontSize: 14,
    fontFamily: 'Inter_500Medium',
  },
  activeFilterText: {
    color: Colors.bg,
    fontFamily: 'Inter_700Bold',
  },
  resultsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginBottom: 16,
    marginTop: 8,
  },
  resultsCount: {
    color: 'white',
    fontSize: 18,
    fontFamily: 'Outfit_700Bold',
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 40,
  },
  stateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  stateText: {
    color: Colors.textSecondary,
    fontSize: 13,
    fontFamily: 'Inter_500Medium',
  },
  footer: {
    marginTop: 20,
    paddingBottom: 40,
  },
  divider: {
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.05)',
    marginBottom: 20,
  },
  footerTitle: {
    color: 'white',
    fontSize: 20,
    fontFamily: 'Outfit_700Bold',
    marginBottom: 16,
  },
  footerEmpty: {
    color: Colors.textSecondary,
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
  },
  footerEvents: {
    paddingBottom: 10,
  },
});
