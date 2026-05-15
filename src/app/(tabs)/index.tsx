import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, ScrollView, Dimensions, TouchableOpacity, Image, Animated, useWindowDimensions, ActivityIndicator } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Feather } from '@expo/vector-icons';
import { FlashList } from '@shopify/flash-list';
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
import { getFeaturedEvents, getFeaturedOrganizers, getTopPickVenues, getVenueCities } from '../../services/customerApi';
import type { CustomerCity, CustomerEvent, CustomerOrganizer, CustomerVenue } from '../../types/customer';

const { width, height } = Dimensions.get('window');
const HERO_HEIGHT = height * 0.52;

const SLIDE_IMAGES = [
  'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?w=800&q=80', // Wedding
  'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?w=800&q=80', // Ballroom
  'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=800&q=80', // Concert
  'https://images.unsplash.com/photo-1505373877841-8d25f7d46678?w=800&q=80', // Corporate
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
  }, [index, width]);

  return (
    <View style={StyleSheet.absoluteFill}>
      <Animated.View 
        style={[
          styles.slidesContainer, 
          { 
            width: width * SLIDE_IMAGES.length,
            transform: [{ translateX: scrollX }] 
          }
        ]}
      >
        {SLIDE_IMAGES.map((img, i) => (
          <Image key={i} source={{ uri: img }} style={[styles.heroImage, { width }]} />
        ))}
      </Animated.View>
    </View>
  );
};

const PatternOverlay = () => (
  <View style={StyleSheet.absoluteFill} pointerEvents="none">
    <Svg width="100%" height="100%">
      <Defs>
        <Pattern
          id="dots"
          x="0"
          y="0"
          width="40"
          height="40"
          patternUnits="userSpaceOnUse"
        >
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
  const { width, height } = useWindowDimensions();
  const HERO_HEIGHT = height > 800 ? height * 0.52 : 400;
  const [venues, setVenues] = useState<CustomerVenue[]>([]);
  const [events, setEvents] = useState<CustomerEvent[]>([]);
  const [cities, setCities] = useState<CustomerCity[]>([]);
  const [organizers, setOrganizers] = useState<CustomerOrganizer[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    const loadHome = async () => {
      try {
        setError(null);
        setIsLoading(true);
        const [topVenues, featuredEvents, cityData, organizerData] = await Promise.all([
          getTopPickVenues(),
          getFeaturedEvents(),
          getVenueCities(),
          getFeaturedOrganizers(),
        ]);
        if (!isMounted) return;
        setVenues(topVenues);
        setEvents(featuredEvents);
        setCities(cityData);
        setOrganizers(organizerData);
      } catch (loadError) {
        if (isMounted) {
          setError(loadError instanceof Error ? loadError.message : 'Unable to load home data.');
          setVenues([]);
          setEvents([]);
          setCities([]);
          setOrganizers([]);
        }
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };

    void loadHome();
    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <ScrollView 
      style={styles.container} 
      showsVerticalScrollIndicator={false}
      stickyHeaderIndices={[1]}
    >
      {/* Hero Section */}
      <View style={[styles.hero, { height: HERO_HEIGHT }]}>
        <HeroSlideshow />
        
        <LinearGradient
          colors={['rgba(10, 15, 30, 0.3)', 'rgba(10, 15, 30, 0.6)', Colors.bg]}
          style={StyleSheet.absoluteFill}
        />
        
        <PatternOverlay />
        
        {/* Hero Header */}
        <View style={[styles.heroHeader, { paddingTop: insets.top + 10 }]}>
          <Logo size="sm" />
          <TouchableOpacity style={styles.notificationBtn}>
            <Feather name="bell" size={24} color="white" />
            <View style={styles.notifDot} />
          </TouchableOpacity>
        </View>

        {/* Hero Content */}
        <View style={styles.heroContent}>
          <Text style={[styles.headline, width > 600 && { fontSize: 64 }]}>EventMitra</Text>
          <Text style={[styles.subHeadline, width > 600 && { fontSize: 24 }]}>“Your partner in every celebration.”</Text>
        </View>
      </View>

      {/* Floating Search Bar (Overlap) */}
      <View style={styles.searchWrapper}>
        <SearchBar onPress={() => router.push('/search')} />
      </View>

      {/* Category Chips */}
      <View style={styles.categoriesSection}>
        <CategoryChips />
      </View>

      {isLoading ? (
        <View style={styles.loadingRow}>
          <ActivityIndicator color={Colors.accent} />
          <Text style={styles.loadingText}>Loading live events...</Text>
        </View>
      ) : error ? (
        <View style={styles.loadingRow}>
          <Text style={styles.loadingText}>{error}</Text>
        </View>
      ) : null}

      {/* Top Venues Section */}
      <View style={styles.section}>
        <SectionHeader 
          title="Top Venues Near You" 
          onSeeAll={() => router.push('/search')} 
        />
        <FlashList
          data={venues}
          renderItem={({ item }) => (
            <VenueCard 
              venue={item} 
              onPress={() => router.push({ pathname: '/venue/[id]', params: { id: item.id } })} 
            />
          )}
          horizontal
          showsHorizontalScrollIndicator={false}
          estimatedItemSize={260}
          contentContainerStyle={styles.horizontalList}
        />
      </View>

      {/* Public Events Section */}
      <View style={styles.section}>
        <SectionHeader 
          title="Live & Upcoming Events 🎟" 
          subtitle="Concerts, shows, buffets & more — grab your tickets"
          onSeeAll={() => {}} 
        />
        <FlashList
          data={events}
          renderItem={({ item }) => (
            <EventCard 
              event={item} 
              onPress={() => router.push({ pathname: '/event/[id]', params: { id: item.id } })} 
            />
          )}
          horizontal
          showsHorizontalScrollIndicator={false}
          estimatedItemSize={300}
          contentContainerStyle={styles.horizontalList}
        />
      </View>

      {/* Cities Section */}
      <View style={styles.section}>
        <SectionHeader title="Popular Cities" />
        <View style={styles.citiesGrid}>
          {cities.map((city) => (
            <View key={city.id} style={styles.cityWrapper}>
              <CityCard city={city} />
            </View>
          ))}
        </View>
      </View>

      {/* Organizers Section */}
      <View style={styles.section}>
        <SectionHeader title="Featured Organizers" />
        <FlashList
          data={organizers}
          renderItem={({ item }) => (
            <OrganizerCard organizer={item} />
          )}
          horizontal
          showsHorizontalScrollIndicator={false}
          estimatedItemSize={120}
          contentContainerStyle={styles.horizontalList}
        />
      </View>

      {/* Footer Padding */}
      <View style={{ height: 100 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.bg,
  },
  hero: {
    width: '100%',
    overflow: 'hidden',
  },
  slidesContainer: {
    flexDirection: 'row',
    width: width * SLIDE_IMAGES.length,
    height: '100%',
  },
  heroImage: {
    width,
    height: '100%',
  },
  heroHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    zIndex: 10,
  },
  notificationBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.1)',
    justifyContent: 'center',
    alignItems: 'center',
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
    borderColor: Colors.bg,
  },
  heroContent: {
    paddingHorizontal: 20,
    position: 'absolute',
    bottom: 60,
  },
  headline: {
    color: 'white',
    fontSize: 48,
    fontFamily: 'Outfit_700Bold',
    lineHeight: 52,
    marginBottom: 4,
  },
  subHeadline: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: 18,
    fontFamily: 'Inter_500Medium_Italic', // Using Italic for tagline elegance
    fontStyle: 'italic',
  },
  searchWrapper: {
    paddingHorizontal: 20,
    marginTop: -27,
    zIndex: 20,
  },
  loadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 20,
    paddingBottom: 10,
  },
  loadingText: {
    color: Colors.textSecondary,
    fontSize: 13,
    fontFamily: 'Inter_500Medium',
  },
  categoriesSection: {
    backgroundColor: Colors.bg,
    paddingTop: 12,
  },
  section: {
    marginTop: 24,
  },
  horizontalList: {
    paddingLeft: 16,
    paddingRight: 16,
    paddingBottom: 20, // Add bottom padding for shadow visibility
  },
  citiesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 12,
  },
  cityWrapper: {
    width: '50%',
    padding: 4,
  },
});
