import React, { useCallback, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Image, TouchableOpacity, Dimensions, FlatList, ActivityIndicator } from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { Feather, Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';

import { Colors } from '../../constants/colors';
import { StarRating } from '../../components/StarRating';
import { VenueCard } from '../../components/VenueCard';
import { getTopPickVenues, getVenueById } from '../../services/customerApi';
import type { CustomerReview, CustomerVenue } from '../../types/customer';

const { width } = Dimensions.get('window');

const Accordion = ({ title, children }: { title: string, children: React.ReactNode }) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <View style={styles.accordion}>
      <TouchableOpacity 
        style={styles.accordionHeader} 
        onPress={() => setIsOpen(!isOpen)}
        activeOpacity={0.7}
      >
        <Text style={styles.accordionTitle}>{title}</Text>
        <Feather name={isOpen ? "chevron-up" : "chevron-down"} size={20} color="white" />
      </TouchableOpacity>
      {isOpen && (
        <View style={styles.accordionContent}>
          {children}
        </View>
      )}
    </View>
  );
};

export default function VenueDetailScreen() {
  const { id } = useLocalSearchParams();
  const insets = useSafeAreaInsets();
  const [venue, setVenue] = useState<CustomerVenue | null>(null);
  const [reviews, setReviews] = useState<CustomerReview[]>([]);
  const [recommendations, setRecommendations] = useState<CustomerVenue[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeImage, setActiveImage] = useState(0);
  const carouselImages = venue?.images?.length
    ? venue.images
    : ['https://images.unsplash.com/photo-1519167758481-83f550bb49b3?w=800&q=80'];

  const loadVenue = useCallback(async () => {
    if (!id || typeof id !== 'string') return;
    try {
      setError(null);
      const [venueData, related] = await Promise.all([
        getVenueById(id),
        getTopPickVenues(),
      ]);
      setVenue(venueData.venue);
      setReviews(venueData.reviews);
      setRecommendations(related.filter((item) => item.id !== id));
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'Unable to load venue.');
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useFocusEffect(
    useCallback(() => {
      setIsLoading(true);
      void loadVenue();
    }, [loadVenue]),
  );

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 120 }}>
        {/* Image Carousel */}
        <View style={styles.carouselContainer}>
          <FlatList
            data={carouselImages}
            renderItem={({ item }) => (
              <Image source={{ uri: item }} style={styles.carouselImage} />
            )}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            onScroll={(e) => {
              const idx = Math.round(e.nativeEvent.contentOffset.x / width);
              setActiveImage(idx);
            }}
          />
          
          {/* Header Buttons */}
          <View style={[styles.headerOverlay, { paddingTop: insets.top + 10 }]}>
            <TouchableOpacity style={styles.headerBtn} onPress={() => router.back()}>
              <BlurView intensity={30} tint="dark" style={styles.blurBtn}>
                <Feather name="chevron-left" size={24} color="white" />
              </BlurView>
            </TouchableOpacity>
            
            <View style={styles.headerRight}>
              <TouchableOpacity style={styles.headerBtn}>
                <BlurView intensity={30} tint="dark" style={styles.blurBtn}>
                  <Feather name="share-2" size={20} color="white" />
                </BlurView>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.headerBtn, { marginLeft: 10 }]}>
                <BlurView intensity={30} tint="dark" style={styles.blurBtn}>
                  <Feather name="heart" size={20} color="white" />
                </BlurView>
              </TouchableOpacity>
            </View>
          </View>

          {/* Indicators */}
          <View style={styles.indicatorWrapper}>
            <View style={styles.indicators}>
              {carouselImages.map((_, i) => (
                <View 
                  key={i} 
                  style={[styles.dot, activeImage === i && styles.activeDot]} 
                />
              ))}
            </View>
            <View style={styles.countBadge}>
              <Text style={styles.countText}>📷 {carouselImages.length}</Text>
            </View>
          </View>
        </View>

        {/* Content */}
        <View style={styles.content}>
          {isLoading ? (
            <View style={styles.loadingState}>
              <ActivityIndicator color={Colors.accent} />
              <Text style={styles.loadingText}>Loading venue...</Text>
            </View>
          ) : error || !venue ? (
            <View style={styles.loadingState}>
              <Text style={styles.loadingText}>{error || 'Venue not found.'}</Text>
            </View>
          ) : (
            <>
          <Text style={styles.title}>{venue.name}</Text>
          
          <View style={styles.ratingRow}>
            <StarRating rating={venue.rating} count={venue.reviewCount} />
          </View>

          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.tagsRow}>
            <View style={styles.tagItem}>
              <Ionicons name="people-outline" size={16} color={Colors.accent} />
              <Text style={styles.tagText}>{venue.capacity} guests</Text>
            </View>
            <View style={styles.tagItem}>
              <Ionicons name="location-outline" size={16} color={Colors.accent} />
              <Text style={styles.tagText}>{venue.city}</Text>
            </View>
            {venue.eventTypes.map((type, i) => (
              <View key={i} style={styles.tagItem}>
                <Text style={styles.tagText}>{type}</Text>
              </View>
            ))}
          </ScrollView>

          <View style={styles.organizerRow}>
            <Image source={{ uri: venue.organizerAvatar }} style={styles.orgAvatar} />
            <View>
              <Text style={styles.orgLabel}>Managed by</Text>
              <View style={styles.orgNameRow}>
                <Text style={styles.orgName}>{venue.organizerName}</Text>
                <Ionicons name="checkmark-circle" size={14} color={Colors.accentBlue} style={{ marginLeft: 4 }} />
              </View>
            </View>
          </View>

          <View style={styles.divider} />

          {/* Accordions */}
          <Accordion title="Full Description">
            <Text style={styles.descText}>{venue.description}</Text>
          </Accordion>
          <Accordion title="What's Included">
            <Text style={styles.descText}>• Professional Sound System{"\n"}• Tables and Chairs{"\n"}• Lighting Setup{"\n"}• On-site Manager</Text>
          </Accordion>
          <Accordion title="Venue Rules & Policies">
            <Text style={styles.descText}>• Outside catering: Allowed{"\n"}• Alcohol: With valid permit{"\n"}• Music deadline: 11 PM</Text>
          </Accordion>
          <Accordion title="Location">
            <View style={styles.mapMock}>
              <Text style={styles.descText}>{venue.location}</Text>
            </View>
          </Accordion>

          <View style={styles.divider} />

          {/* Reviews */}
          <Text style={styles.sectionTitle}>Highlighted Reviews</Text>
          {reviews.length > 0 ? (
            reviews.slice(0, 2).map((review) => (
              <View key={review.id} style={styles.reviewCard}>
                <View style={styles.reviewHeader}>
                  <View style={[styles.avatarCircle, { backgroundColor: Colors.accent }]}>
                    <Text style={styles.avatarInitital}>{review.customerName.charAt(0)}</Text>
                  </View>
                  <View style={styles.reviewUser}>
                    <Text style={styles.reviewName}>{review.customerName}</Text>
                    <Text style={styles.reviewMeta}>{review.customerCity} • {review.date}</Text>
                  </View>
                </View>
                <StarRating rating={review.rating} size={10} />
                <Text style={styles.reviewBody}>{review.text}</Text>
              </View>
            ))
          ) : (
            <Text style={styles.emptyReviews}>No reviews yet.</Text>
          )}

          {/* Recommendations */}
          <Text style={[styles.sectionTitle, { marginTop: 32 }]}>You might also like...</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -16, paddingHorizontal: 16 }}>
            {recommendations.map((v) => (
              <VenueCard key={v.id} venue={v} onPress={() => router.push({ pathname: '/venue/[id]', params: { id: v.id } })} />
            ))}
          </ScrollView>
            </>
          )}
        </View>
      </ScrollView>

      {/* Sticky Bottom Bar */}
      <BlurView intensity={80} tint="dark" style={[styles.stickyBottom, { paddingBottom: Math.max(insets.bottom, 16) }]}>
        <View style={styles.bottomInfo}>
          <Text style={styles.priceLabel}>From</Text>
          <Text style={styles.priceValue}>₹{venue?.pricePerEvent.toLocaleString('en-IN') || '--'}</Text>
          <Text style={styles.priceUnit}>per event</Text>
        </View>
        <TouchableOpacity style={styles.ctaBtn}>
          <Text style={styles.ctaText}>Check Availability</Text>
        </TouchableOpacity>
      </BlurView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.bg,
  },
  carouselContainer: {
    height: 360,
    width: '100%',
  },
  carouselImage: {
    width,
    height: 360,
  },
  headerOverlay: {
    position: 'absolute',
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
  },
  headerBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    overflow: 'hidden',
  },
  headerRight: {
    flexDirection: 'row',
  },
  blurBtn: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  indicatorWrapper: {
    position: 'absolute',
    bottom: 20,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  indicators: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(255,255,255,0.4)',
    marginHorizontal: 4,
  },
  activeDot: {
    backgroundColor: 'white',
    width: 8,
    height: 8,
  },
  countBadge: {
    position: 'absolute',
    right: 20,
    backgroundColor: 'rgba(0,0,0,0.5)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  countText: {
    color: 'white',
    fontSize: 12,
    fontFamily: 'Inter_600SemiBold',
  },
  content: {
    padding: 16,
  },
  loadingState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
    gap: 12,
  },
  loadingText: {
    color: Colors.textSecondary,
    fontSize: 13,
    fontFamily: 'Inter_500Medium',
    textAlign: 'center',
  },
  title: {
    color: 'white',
    fontSize: 28,
    fontFamily: 'Outfit_700Bold',
    marginBottom: 8,
  },
  ratingRow: {
    marginBottom: 16,
  },
  tagsRow: {
    flexDirection: 'row',
    marginBottom: 24,
  },
  tagItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    marginRight: 8,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  tagText: {
    color: 'white',
    fontSize: 13,
    fontFamily: 'Inter_500Medium',
    marginLeft: 6,
  },
  organizerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  orgAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    marginRight: 12,
  },
  orgLabel: {
    color: Colors.textSecondary,
    fontSize: 11,
    fontFamily: 'Inter_400Regular',
  },
  orgNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  orgName: {
    color: 'white',
    fontSize: 15,
    fontFamily: 'Inter_600SemiBold',
  },
  divider: {
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.05)',
    marginVertical: 12,
  },
  accordion: {
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.05)',
  },
  accordionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 16,
  },
  accordionTitle: {
    color: 'white',
    fontSize: 16,
    fontFamily: 'Outfit_600SemiBold',
  },
  accordionContent: {
    paddingBottom: 16,
  },
  descText: {
    color: Colors.textSecondary,
    fontSize: 15,
    fontFamily: 'Inter_400Regular',
    lineHeight: 22,
  },
  sectionTitle: {
    color: 'white',
    fontSize: 20,
    fontFamily: 'Outfit_700Bold',
    marginTop: 20,
    marginBottom: 16,
  },
  emptyReviews: {
    color: Colors.textMuted,
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
    marginBottom: 10,
  },
  reviewCard: {
    backgroundColor: Colors.surface,
    padding: 16,
    borderRadius: 16,
    marginBottom: 16,
  },
  reviewHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  avatarCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  avatarInitital: {
    color: Colors.bg,
    fontSize: 14,
    fontFamily: 'Outfit_700Bold',
  },
  reviewUser: {
    flex: 1,
  },
  reviewName: {
    color: 'white',
    fontSize: 14,
    fontFamily: 'Inter_600SemiBold',
  },
  reviewMeta: {
    color: Colors.textSecondary,
    fontSize: 10,
    fontFamily: 'Inter_400Regular',
  },
  reviewBody: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
    marginTop: 8,
    lineHeight: 20,
  },
  seeAllBtn: {
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    borderRadius: 100,
    paddingVertical: 12,
    alignItems: 'center',
  },
  seeAllText: {
    color: 'white',
    fontSize: 14,
    fontFamily: 'Inter_600SemiBold',
  },
  stickyBottom: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.1)',
  },
  bottomInfo: {
    flex: 1,
  },
  priceLabel: {
    color: Colors.textSecondary,
    fontSize: 11,
    fontFamily: 'Inter_400Regular',
  },
  priceValue: {
    color: 'white',
    fontSize: 22,
    fontFamily: 'Outfit_700Bold',
  },
  priceUnit: {
    color: Colors.textMuted,
    fontSize: 11,
    fontFamily: 'Inter_400Regular',
  },
  ctaBtn: {
    backgroundColor: Colors.accentBlue,
    height: 52,
    paddingHorizontal: 24,
    borderRadius: 100,
    justifyContent: 'center',
    alignItems: 'center',
  },
  ctaText: {
    color: Colors.bg,
    fontSize: 16,
    fontFamily: 'Inter_700Bold',
  },
  mapMock: {
    height: 100,
    backgroundColor: Colors.surfaceHigh,
    borderRadius: 12,
    justifyContent: 'center',
    padding: 12,
  },
});
