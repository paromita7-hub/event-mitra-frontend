import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  TextInput,
  RefreshControl,
  FlatList,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { Colors } from '../constants/colors';
import { VenueListCard } from '../components/VenueListCard';
import { EventCard } from '../components/EventCard';
import { EmptyState } from '../components/EmptyState';
import { AuthButton } from '../components/auth/AuthButton';
import { ListSkeleton } from '../components/SkeletonLoader';
import { searchService } from '../services/searchService';
import type { CustomerEvent, CustomerVenue } from '../types/customer';
import { useWishlist } from '../contexts/WishlistContext';

const RECENT_SEARCHES_KEY = 'eventmitra.recent.searches';
const FILTERS = ['All', 'Venues', 'Events', 'Indoor', 'Outdoor', 'Budget (< ₹50K)', 'Premium', 'Top Rated'];

type SearchType = 'all' | 'venues' | 'events';

export default function SearchScreen() {
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{
    q?: string;
    city?: string;
    type?: SearchType;
    organizerId?: string;
  }>();
  const { isVenueWishlisted, toggleVenue, isEventWishlisted, toggleEvent } = useWishlist();
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [query, setQuery] = useState(params.q || '');
  const [venues, setVenues] = useState<CustomerVenue[]>([]);
  const [events, setEvents] = useState<CustomerEvent[]>([]);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [totalResults, setTotalResults] = useState(0);
  const [activeType, setActiveType] = useState<SearchType>(params.type || 'all');
  const [sortBy] = useState<'relevance' | 'price_asc' | 'price_desc' | 'rating'>('relevance');
  const [page, setPage] = useState(1);
  const [hasNextPage, setHasNextPage] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadRecentSearches = useCallback(async () => {
    const stored = await AsyncStorage.getItem(RECENT_SEARCHES_KEY);
    if (!stored) return;

    try {
      setRecentSearches(JSON.parse(stored) as string[]);
    } catch {
      setRecentSearches([]);
    }
  }, []);

  const persistRecentSearch = useCallback(async (value: string) => {
    const trimmed = value.trim();
    if (trimmed.length < 2) return;

    const next = [trimmed, ...recentSearches.filter((item) => item !== trimmed)].slice(0, 5);
    setRecentSearches(next);
    await AsyncStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(next));
  }, [recentSearches]);

  const runSearch = useCallback(
    async (nextQuery: string, nextPage = 1, append = false) => {
      if (nextQuery.trim().length < 2 && !params.city) {
        setVenues([]);
        setEvents([]);
        setTotalResults(0);
        setHasNextPage(false);
        return;
      }

      try {
        if (append) {
          setLoadingMore(true);
        } else {
          setIsLoading(true);
          setError(null);
        }

        const result = await searchService.search(nextQuery, {
          city: params.city,
          type: activeType,
          organizerId: params.organizerId,
          sortBy: sortBy === 'relevance' ? undefined : sortBy,
          page: nextPage,
          limit: 10,
        });

        setVenues((current) => (append ? [...current, ...result.venues] : result.venues));
        setEvents((current) => (append ? [...current, ...result.events] : result.events));
        setTotalResults(result.totalResults);
        setPage(nextPage);
        setHasNextPage(Boolean(result.pagination?.hasNext));
        setSuggestions([]);
        await persistRecentSearch(nextQuery);
      } catch (loadError) {
        setError(loadError instanceof Error ? loadError.message : 'Unable to fetch search results.');
        if (!append) {
          setVenues([]);
          setEvents([]);
          setTotalResults(0);
        }
      } finally {
        setIsLoading(false);
        setLoadingMore(false);
        setRefreshing(false);
      }
    },
    [activeType, params.city, params.organizerId, persistRecentSearch, sortBy],
  );

  useEffect(() => {
    void loadRecentSearches();
  }, [loadRecentSearches]);

  useEffect(() => {
    if (params.q || params.city || params.organizerId) {
      void runSearch(params.q || '', 1, false);
    }
  }, [params.city, params.organizerId, params.q, runSearch]);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);

    if (query.trim().length >= 2) {
      void searchService
        .getSuggestions(query)
        .then(setSuggestions)
        .catch(() => setSuggestions([]));
    } else {
      setSuggestions([]);
    }

    debounceRef.current = setTimeout(() => {
      if (query.trim().length >= 2) {
        void runSearch(query, 1, false);
      }
    }, 300);

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [query, runSearch]);

  const handleRefresh = useCallback(() => {
    setRefreshing(true);
    void runSearch(query, 1, false);
  }, [query, runSearch]);

  const handleLoadMore = useCallback(() => {
    if (!hasNextPage || loadingMore || isLoading) return;
    void runSearch(query, page + 1, true);
  }, [hasNextPage, isLoading, loadingMore, page, query, runSearch]);

  const handleFilterPress = useCallback((label: string) => {
    if (label === 'All') setActiveType('all');
    if (label === 'Venues') setActiveType('venues');
    if (label === 'Events') setActiveType('events');
  }, []);

  useEffect(() => {
    if (query.trim().length >= 2 || params.city) {
      void runSearch(query, 1, false);
    }
  }, [activeType, params.city, query, runSearch]);

  const showInitialState = !query.trim() && !params.city && venues.length === 0 && events.length === 0 && !isLoading;

  const combinedData = useMemo(
    () => [
      ...(activeType === 'events' ? [] : venues.map((venue) => ({ type: 'venue' as const, item: venue }))),
      ...(activeType === 'venues' ? [] : events.map((event) => ({ type: 'event' as const, item: event }))),
    ],
    [activeType, events, venues],
  );

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Feather name="chevron-left" size={28} color="white" />
        </TouchableOpacity>

        <View style={styles.searchContainer}>
          <View style={styles.searchInputWrap}>
            <Feather name="search" size={18} color={Colors.textSecondary} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search venues, events, organizers..."
              placeholderTextColor={Colors.textSecondary}
              autoFocus
              value={query}
              onChangeText={setQuery}
              onSubmitEditing={() => void runSearch(query, 1, false)}
            />
            {query ? (
              <TouchableOpacity
                onPress={() => {
                  setQuery('');
                  setVenues([]);
                  setEvents([]);
                  setSuggestions([]);
                  setTotalResults(0);
                }}>
                <Feather name="x" size={18} color={Colors.textSecondary} />
              </TouchableOpacity>
            ) : null}
          </View>
          {suggestions.length > 0 ? (
            <View style={styles.suggestionsBox}>
              {suggestions.map((suggestion) => (
                <TouchableOpacity
                  key={suggestion}
                  style={styles.suggestionRow}
                  onPress={() => {
                    setQuery(suggestion);
                    void runSearch(suggestion, 1, false);
                  }}>
                  <Feather name="search" size={16} color={Colors.textSecondary} />
                  <Text style={styles.suggestionText}>{suggestion}</Text>
                </TouchableOpacity>
              ))}
            </View>
          ) : null}
        </View>
      </View>

      <View style={styles.filtersWrapper}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filtersScroll}>
          {FILTERS.map((label) => {
            const isActive =
              (label === 'All' && activeType === 'all') ||
              (label === 'Venues' && activeType === 'venues') ||
              (label === 'Events' && activeType === 'events');

            return (
              <TouchableOpacity
                key={label}
                style={[styles.filterChip, isActive && styles.activeFilter]}
                onPress={() => handleFilterPress(label)}>
                <Text style={[styles.filterText, isActive && styles.activeFilterText]}>{label}</Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {showInitialState ? (
        <ScrollView contentContainerStyle={styles.initialState}>
          <Text style={styles.initialTitle}>Search for venues, events, organizers...</Text>
          {recentSearches.length ? (
            <>
              <Text style={styles.recentLabel}>Recent searches</Text>
              {recentSearches.map((item) => (
                <TouchableOpacity key={item} style={styles.recentRow} onPress={() => setQuery(item)}>
                  <Feather name="clock" size={16} color={Colors.textMuted} />
                  <Text style={styles.recentText}>{item}</Text>
                </TouchableOpacity>
              ))}
            </>
          ) : null}
        </ScrollView>
      ) : (
        <>
          <View style={styles.resultsHeader}>
            <Text style={styles.resultsCount}>
              {totalResults} results{query ? ` for "${query}"` : ''}
            </Text>
          </View>

          {isLoading ? <ListSkeleton count={4} /> : null}

          {!isLoading && error ? (
            <View style={styles.stateRow}>
              <Feather name="alert-circle" size={48} color={Colors.error} />
              <Text style={styles.stateText}>{error}</Text>
              <AuthButton label="Try Again" onPress={() => void runSearch(query, 1, false)} variant="secondary" />
            </View>
          ) : null}

          {!isLoading && !error && combinedData.length === 0 ? (
            <EmptyState
              title={`No results${query ? ` for "${query}"` : ''}`}
              message="Try different keywords or adjust your filters."
              buttonLabel="Clear filters"
              onPress={() => {
                setActiveType('all');
                setQuery('');
              }}
            />
          ) : null}

          {!isLoading && !error && combinedData.length > 0 ? (
            <FlatList
              data={combinedData}
              refreshControl={
                <RefreshControl
                  refreshing={refreshing}
                  onRefresh={handleRefresh}
                  tintColor={Colors.accent}
                  colors={[Colors.accent]}
                />
              }
              onEndReached={handleLoadMore}
              onEndReachedThreshold={0.3}
              renderItem={({ item, index }) => {
                if (item.type === 'venue') {
                  return (
                    <VenueListCard
                      venue={item.item}
                      highlighted={index === 0}
                      isWishlisted={isVenueWishlisted(item.item.id)}
                      onToggleWishlist={() => void toggleVenue(item.item.id)}
                      onPress={() => router.push({ pathname: '/venue/[id]' as any, params: { id: item.item.id } })}
                    />
                  );
                }

                return (
                  <View style={styles.eventWrap}>
                    <EventCard
                      event={item.item}
                      isWishlisted={isEventWishlisted(item.item.id)}
                      onToggleWishlist={() => void toggleEvent(item.item.id)}
                      onPress={() => router.push({ pathname: '/event/[id]' as any, params: { id: item.item.id } })}
                    />
                  </View>
                );
              }}
              ListFooterComponent={
                loadingMore ? (
                  <Text style={styles.loadingMoreText}>Loading more...</Text>
                ) : null
              }
              keyExtractor={(item) => `${item.type}-${item.item.id}`}
              contentContainerStyle={styles.listContent}
            />
          ) : null}
        </>
      )}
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
    alignItems: 'flex-start',
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  backBtn: {
    marginRight: 10,
    marginTop: 10,
  },
  searchContainer: {
    flex: 1,
    zIndex: 10,
  },
  searchInputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: 14,
    height: 54,
  },
  searchInput: {
    flex: 1,
    marginHorizontal: 10,
    color: Colors.textPrimary,
    fontFamily: 'Inter_400Regular',
    fontSize: 15,
  },
  suggestionsBox: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 18,
    marginTop: 8,
    overflow: 'hidden',
  },
  suggestionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 12,
    gap: 10,
  },
  suggestionText: {
    color: Colors.textPrimary,
    fontFamily: 'Inter_400Regular',
    fontSize: 14,
  },
  filtersWrapper: {
    paddingVertical: 14,
  },
  filtersScroll: {
    paddingHorizontal: 16,
    alignItems: 'center',
  },
  filterChip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 999,
    backgroundColor: Colors.surface,
    marginRight: 8,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  activeFilter: {
    backgroundColor: Colors.accent,
    borderColor: Colors.accent,
  },
  filterText: {
    color: Colors.textPrimary,
    fontSize: 13,
    fontFamily: 'Inter_500Medium',
  },
  activeFilterText: {
    color: Colors.bg,
    fontFamily: 'Inter_700Bold',
  },
  initialState: {
    padding: 24,
  },
  initialTitle: {
    color: Colors.textPrimary,
    fontFamily: 'Outfit_700Bold',
    fontSize: 22,
    marginBottom: 18,
  },
  recentLabel: {
    color: Colors.textSecondary,
    fontFamily: 'Inter_600SemiBold',
    fontSize: 13,
    marginBottom: 10,
  },
  recentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 10,
  },
  recentText: {
    color: Colors.textPrimary,
    fontFamily: 'Inter_400Regular',
    fontSize: 14,
  },
  resultsHeader: {
    paddingHorizontal: 16,
    marginBottom: 10,
  },
  resultsCount: {
    color: Colors.textPrimary,
    fontSize: 18,
    fontFamily: 'Outfit_700Bold',
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 32,
  },
  eventWrap: {
    marginBottom: 18,
  },
  stateRow: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    gap: 12,
  },
  stateText: {
    color: Colors.textSecondary,
    fontFamily: 'Inter_500Medium',
    fontSize: 14,
    textAlign: 'center',
  },
  loadingMoreText: {
    color: Colors.textSecondary,
    fontFamily: 'Inter_500Medium',
    fontSize: 13,
    textAlign: 'center',
    paddingVertical: 16,
  },
});
