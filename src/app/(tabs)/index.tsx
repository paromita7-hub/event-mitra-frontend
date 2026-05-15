import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Dimensions,
  TouchableOpacity,
  Image,
  Animated,
  useWindowDimensions,
  RefreshControl,
  FlatList,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path, Defs, Pattern, Rect } from 'react-native-svg';

import { Colors } from '../../constants/colors';
import { Logo } from '../../components/Logo';
import { SearchBar } from '../../components/SearchBar';
import { CategoryChips } from '../../components/CategoryChips';
import { SectionHeader } from '../../components/SectionHeader';
import { VenueCard } from '../../components/VenueCard';
import { EventCard } from '../../components/EventCard';
import { CityCard } from '../../components/CityCard';
import { OrganizerCard } from '../../components/OrganizerCard';
import { AuthButton } from '../../components/auth/AuthButton';
import { HomeSkeleton, SkeletonBlock } from '../../components/SkeletonLoader';
import { eventService } from '../../services/eventService';
import { organizerService } from '../../services/organizerService';
import { venueService } from '../../services/venueService';
import type { CustomerCity, CustomerEvent, CustomerOrganizer, CustomerVenue } from '../../types/customer';
import { useWishlist } from '../../contexts/WishlistContext';
import { useNotificationContext } from '../../contexts/NotificationContext';
import { useToast } from '../../contexts/ToastContext';

const { height } = Dimensions.get('window');

const SLIDE_IMAGES = [
  'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?w=800&q=80',
  'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?w=800&q=80',
  'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=800&q=80',
  'https://images.unsplash.com/photo-1505373877841-8d25f7d46678?w=800&q=80',
];

const HeroSlideshow = () => {
  const { width } = useWindowDimensions();
  const [index, setIndex] = useState(0);
  const scrollX = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const timer = setInterval(() => {
      setIndex((prevIndex) => (prevIndex + 1) % SLIDE_IMAGES.length);
    }, 4000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    Animated.spring(scrollX, {
      toValue: index * -width,
      useNativeDriver: true,
      friction: 8,
      tension: 40,
    }).start();
  }, [index, scrollX, width]);

  return (
    <View style={StyleSheet.absoluteFill}>
      <Animated.View
        style={[
          styles.slidesContainer,
          {
            width: width * SLIDE_IMAGES.length,
            transform: [{ translateX: scrollX }],
          },
        ]}>
        {SLIDE_IMAGES.map((img, imageIndex) => (
          <Image key={imageIndex} source={{ uri: img }} style={[styles.heroImage, { width }]} />
        ))}
      </Animated.View>
    </View>
  );
};

const PatternOverlay = () => (
  <View style={StyleSheet.absoluteFill} pointerEvents="none">
    <Svg width="100%" height="100%">
      <Defs>
        <Pattern id="dots" x="0" y="0" width="40" height="40" patternUnits="userSpaceOnUse">
          <Path
            d="M 2 2 L 2 2 M 20 20 L 20 20"
            stroke="rgba(255, 122, 0, 0.15)"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </Pattern>
      </Defs>
      <Rect width="100%" height="100%" fill="url(#dots)" />
    </Svg>
  </View>
);

export default function ExploreScreen() {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const heroHeight = height > 800 ? height * 0.52 : 400;
  const { isVenueWishlisted, isEventWishlisted, toggleVenue, toggleEvent } = useWishlist();
  const { unreadCount, refreshUnreadCount } = useNotificationContext();
  const { showToast } = useToast();

  const [featuredVenues, setFeaturedVenues] = useState<CustomerVenue[]>([]);
  const [topPickVenues, setTopPickVenues] = useState<CustomerVenue[]>([]);
  const [featuredEvents, setFeaturedEvents] = useState<CustomerEvent[]>([]);
  const [cities, setCities] = useState<CustomerCity[]>([]);
  const [organizers, setOrganizers] = useState<CustomerOrganizer[]>([]);
  const [activeCategory, setActiveCategory] = useState('Birthday');
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [sectionLoading, setSectionLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadHome = useCallback(async () => {
    try {
      setError(null);
      const [featuredVenueData, topPickVenueData, eventData, cityData, organizerData] = await Promise.all([
        venueService.getFeaturedVenues(),
        venueService.getTopPickVenues(),
        eventService.getFeaturedEvents(),
        venueService.getCities(),
        organizerService.getFeaturedOrganizers(),
      ]);

      setFeaturedVenues(featuredVenueData);
      setTopPickVenues(topPickVenueData);
      setFeaturedEvents(eventData);
      setCities(cityData);
      setOrganizers(organizerData);
      await refreshUnreadCount();
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'Unable to load your home feed.');
      setFeaturedVenues([]);
      setTopPickVenues([]);
      setFeaturedEvents([]);
      setCities([]);
      setOrganizers([]);
    } finally {
      setIsLoading(false);
      setRefreshing(false);
    }
  }, [refreshUnreadCount]);

  useEffect(() => {
    void loadHome();
  }, [loadHome]);

  const handleRefresh = useCallback(() => {
    setRefreshing(true);
    void loadHome();
  }, [loadHome]);

  const handleCategorySelect = useCallback(async (category: string) => {
    setActiveCategory(category);
    setSectionLoading(true);

    try {
      const response = await venueService.getVenues({ eventType: category, limit: 10 });
      setTopPickVenues(response.venues);
    } catch (filterError) {
      showToast(filterError instanceof Error ? filterError.message : 'Unable to filter venues.', 'error');
    } finally {
      setSectionLoading(false);
    }
  }, [showToast]);

  const notificationLabel = useMemo(() => {
    if (unreadCount <= 0) return null;
    if (unreadCount > 9) return '9+';
    return String(unreadCount);
  }, [unreadCount]);

  return (
    <ScrollView
      style={styles.container}
      showsVerticalScrollIndicator={false}
      stickyHeaderIndices={[1]}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={handleRefresh}
          tintColor={Colors.accent}
          colors={[Colors.accent]}
        />
      }>
      <View style={[styles.hero, { height: heroHeight }]}>
        <HeroSlideshow />
        <LinearGradient
          colors={['rgba(10, 15, 30, 0.3)', 'rgba(10, 15, 30, 0.6)', Colors.bg]}
          style={StyleSheet.absoluteFill}
        />
        <PatternOverlay />

        <View style={[styles.heroHeader, { paddingTop: insets.top + 10 }]}>
          <Logo size="sm" />
          <TouchableOpacity style={styles.notificationBtn} onPress={() => router.push('/notifications' as any)}>
            <Feather name="bell" size={24} color="white" />
            {notificationLabel ? (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{notificationLabel}</Text>
              </View>
            ) : null}
          </TouchableOpacity>
        </View>

        <View style={styles.heroContent}>
          <Text style={[styles.headline, width > 600 && { fontSize: 64 }]}>EventMitra</Text>
          <Text style={[styles.subHeadline, width > 600 && { fontSize: 24 }]}>
            Your partner in every celebration.
          </Text>
        </View>
      </View>

      <View style={styles.searchWrapper}>
        <SearchBar onPress={() => router.push('/search' as any)} />
      </View>

      <View style={styles.categoriesSection}>
        <CategoryChips activeId={undefined} onSelect={handleCategorySelect} />
      </View>

      {isLoading ? <HomeSkeleton /> : null}

      {!isLoading && error ? (
        <View style={styles.centerState}>
          <Feather name="alert-circle" size={48} color={Colors.error} />
          <Text style={styles.centerStateText}>{error}</Text>
          <AuthButton label="Try Again" onPress={() => void loadHome()} variant="secondary" />
        </View>
      ) : null}

      {!isLoading && !error ? (
        <>
          <View style={styles.section}>
            <SectionHeader title="Top Venues Near You" onSeeAll={() => router.push('/search?type=venues' as any)} />
            {sectionLoading ? (
              <View style={styles.horizontalList}>
                {Array.from({ length: 3 }).map((_, index) => (
                  <SkeletonBlock key={index} style={styles.sectionCardSkeleton} />
                ))}
              </View>
            ) : (
              <FlatList
                data={topPickVenues.length ? topPickVenues : featuredVenues}
                renderItem={({ item }) => (
                  <VenueCard
                    venue={item}
                    isWishlisted={isVenueWishlisted(item.id)}
                    onToggleWishlist={() => void toggleVenue(item.id)}
                    onPress={() => router.push({ pathname: '/venue/[id]' as any, params: { id: item.id } })}
                  />
                )}
                horizontal
                showsHorizontalScrollIndicator={false}
                keyExtractor={(item) => item.id}
                contentContainerStyle={styles.horizontalList}
              />
            )}
          </View>

          <View style={styles.section}>
            <SectionHeader
              title="Live & Upcoming Events"
              subtitle="Concerts, shows, buffets & more"
              onSeeAll={() => router.push('/search?type=events' as any)}
            />
            <FlatList
              data={featuredEvents}
              renderItem={({ item }) => (
                <EventCard
                  event={item}
                  isWishlisted={isEventWishlisted(item.id)}
                  onToggleWishlist={() => void toggleEvent(item.id)}
                  onPress={() => router.push({ pathname: '/event/[id]' as any, params: { id: item.id } })}
                />
              )}
              horizontal
              showsHorizontalScrollIndicator={false}
              keyExtractor={(item) => item.id}
              contentContainerStyle={styles.horizontalList}
            />
          </View>

          <View style={styles.section}>
            <SectionHeader title="Popular Cities" />
            <View style={styles.citiesGrid}>
              {cities.map((city) => (
                <View key={city.id} style={styles.cityWrapper}>
                  <CityCard city={city} onPress={() => router.push(`/search?city=${encodeURIComponent(city.name)}` as any)} />
                </View>
              ))}
            </View>
          </View>

          <View style={styles.section}>
            <SectionHeader title="Featured Organizers" />
            <FlatList
              data={organizers}
              renderItem={({ item }) => (
                <OrganizerCard
                  organizer={item}
                  onPress={() => router.push(`/search?organizerId=${item.id}` as any)}
                />
              )}
              horizontal
              showsHorizontalScrollIndicator={false}
              keyExtractor={(item) => item.id}
              contentContainerStyle={styles.horizontalList}
            />
          </View>
        </>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.bg,
  },
  hero: {
    justifyContent: 'space-between',
  },
  slidesContainer: {
    flexDirection: 'row',
    height: '100%',
  },
  heroImage: {
    height: '100%',
    resizeMode: 'cover',
  },
  heroHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
  },
  notificationBtn: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: 'rgba(255,255,255,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.14)',
  },
  badge: {
    position: 'absolute',
    right: -4,
    top: -4,
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: Colors.error,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  badgeText: {
    color: Colors.textPrimary,
    fontSize: 10,
    fontFamily: 'Inter_700Bold',
  },
  heroContent: {
    paddingHorizontal: 20,
    paddingBottom: 92,
  },
  headline: {
    color: Colors.textPrimary,
    fontFamily: 'Outfit_700Bold',
    fontSize: 48,
  },
  subHeadline: {
    color: Colors.textSecondary,
    fontFamily: 'Inter_500Medium',
    fontSize: 18,
    marginTop: 8,
  },
  searchWrapper: {
    marginTop: -32,
    paddingHorizontal: 16,
    zIndex: 10,
    backgroundColor: Colors.bg,
    paddingBottom: 4,
  },
  categoriesSection: {
    marginTop: 4,
  },
  section: {
    marginTop: 20,
  },
  horizontalList: {
    paddingHorizontal: 16,
  },
  sectionCardSkeleton: {
    width: 260,
    height: 180,
    borderRadius: 24,
    marginRight: 16,
  },
  citiesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 16,
  },
  cityWrapper: {
    width: '50%',
    padding: 6,
  },
  centerState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingVertical: 40,
    gap: 12,
  },
  centerStateText: {
    color: Colors.textSecondary,
    fontFamily: 'Inter_500Medium',
    fontSize: 14,
    textAlign: 'center',
  },
});
