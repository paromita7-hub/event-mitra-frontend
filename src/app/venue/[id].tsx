import React, { useCallback, useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  Dimensions,
  FlatList,
  RefreshControl,
  Share,
} from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { Feather, Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';

import { Colors } from '../../constants/colors';
import { StarRating } from '../../components/StarRating';
import { VenueCard } from '../../components/VenueCard';
import { AuthButton } from '../../components/auth/AuthButton';
import { DetailSkeleton } from '../../components/SkeletonLoader';
import { BookingBottomSheet } from '../../components/BookingBottomSheet';
import { venueService } from '../../services/venueService';
import { reviewService } from '../../services/reviewService';
import type { CustomerReview, CustomerVenue } from '../../types/customer';
import { formatCurrency } from '../../utils/format';
import { useWishlist } from '../../contexts/WishlistContext';
import { useToast } from '../../contexts/ToastContext';

const { width } = Dimensions.get('window');

const Accordion = ({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <View style={styles.accordion}>
      <TouchableOpacity style={styles.accordionHeader} onPress={() => setIsOpen((value) => !value)} activeOpacity={0.7}>
        <Text style={styles.accordionTitle}>{title}</Text>
        <Feather name={isOpen ? 'chevron-up' : 'chevron-down'} size={20} color="white" />
      </TouchableOpacity>
      {isOpen ? <View style={styles.accordionContent}>{children}</View> : null}
    </View>
  );
};

export default function VenueDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const { isVenueWishlisted, toggleVenue } = useWishlist();
  const { showToast } = useToast();
  const [venue, setVenue] = useState<CustomerVenue | null>(null);
  const [reviews, setReviews] = useState<CustomerReview[]>([]);
  const [recommendations, setRecommendations] = useState<CustomerVenue[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeImage, setActiveImage] = useState(0);
  const [showBookingSheet, setShowBookingSheet] = useState(false);

  const carouselImages = venue?.images?.length ? venue.images : [venue?.coverImage || ''];

  const loadVenue = useCallback(async () => {
    if (!id) return;

    try {
      setError(null);
      const venueResponse = await venueService.getVenueById(id);
      setVenue(venueResponse.venue);

      const [reviewResponse, related] = await Promise.all([
        reviewService.getVenueReviews(id, { limit: 3 }),
        venueService.getVenues({ city: venueResponse.venue.city, limit: 5 }),
      ]);

      setReviews(reviewResponse.reviews);
      setRecommendations(related.venues.filter((item) => item.id !== id).slice(0, 5));
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'Unable to load venue.');
    } finally {
      setIsLoading(false);
      setRefreshing(false);
    }
  }, [id]);

  useFocusEffect(
    useCallback(() => {
      setIsLoading(true);
      void loadVenue();
    }, [loadVenue]),
  );

  const isWishlisted = venue ? isVenueWishlisted(venue.id) : false;
  const includesText = useMemo(() => {
    if (!venue) return '';
    const parts = [...venue.amenities, ...venue.tags].filter(Boolean);
    return parts.length ? parts.map((item) => `• ${item}`).join('\n') : 'Amenities will be confirmed by the organizer.';
  }, [venue]);

  const policyText = useMemo(() => {
    if (!venue?.policies) return 'Policies will be shared by the organizer after request.';

    return [
      venue.policies.minAdvanceBookingDays
        ? `• Minimum ${venue.policies.minAdvanceBookingDays} days advance booking`
        : null,
      venue.policies.cancellationPolicy
        ? `• Cancellation policy: ${venue.policies.cancellationPolicy.replace(/_/g, ' ')}`
        : null,
      venue.policies.checkInTime ? `• Check-in: ${venue.policies.checkInTime}` : null,
      venue.policies.checkOutTime ? `• Check-out: ${venue.policies.checkOutTime}` : null,
      venue.policies.specialTerms ? `• ${venue.policies.specialTerms}` : null,
    ]
      .filter(Boolean)
      .join('\n');
  }, [venue]);

  if (isLoading) {
    return (
      <View style={styles.container}>
        <DetailSkeleton />
      </View>
    );
  }

  if (!venue || error) {
    return (
      <View style={styles.container}>
        <View style={styles.stateWrapper}>
          <Feather name="alert-circle" size={48} color={Colors.error} />
          <Text style={styles.stateText}>{error || 'Venue not found.'}</Text>
          <AuthButton label="Try Again" onPress={() => void loadVenue()} variant="secondary" />
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 120 }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              void loadVenue();
            }}
            tintColor={Colors.accent}
            colors={[Colors.accent]}
          />
        }>
        <View style={styles.carouselContainer}>
          <FlatList
            data={carouselImages}
            keyExtractor={(item, index) => `${item}-${index}`}
            renderItem={({ item }) => <Image source={{ uri: item }} style={styles.carouselImage} />}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            onScroll={(event) => {
              const nextIndex = Math.round(event.nativeEvent.contentOffset.x / width);
              setActiveImage(nextIndex);
            }}
          />

          <View style={[styles.headerOverlay, { paddingTop: insets.top + 10 }]}>
            <TouchableOpacity style={styles.headerBtn} onPress={() => router.back()}>
              <BlurView intensity={30} tint="dark" style={styles.blurBtn}>
                <Feather name="chevron-left" size={24} color="white" />
              </BlurView>
            </TouchableOpacity>

            <View style={styles.headerRight}>
              <TouchableOpacity
                style={styles.headerBtn}
                onPress={() =>
                  void Share.share({
                    message: `Check out ${venue.name} on EventMitra! Book it at ${formatCurrency(venue.pricePerEvent)} per event.`,
                  })
                }>
                <BlurView intensity={30} tint="dark" style={styles.blurBtn}>
                  <Feather name="share-2" size={20} color="white" />
                </BlurView>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.headerBtn, { marginLeft: 10 }]} onPress={() => void toggleVenue(venue.id)}>
                <BlurView intensity={30} tint="dark" style={styles.blurBtn}>
                  <Feather name="heart" size={20} color={isWishlisted ? Colors.accent : 'white'} />
                </BlurView>
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.indicatorWrapper}>
            <View style={styles.indicators}>
              {carouselImages.map((_, index) => (
                <View key={index} style={[styles.dot, activeImage === index && styles.activeDot]} />
              ))}
            </View>
            <View style={styles.countBadge}>
              <Text style={styles.countText}>📷 {carouselImages.length}</Text>
            </View>
          </View>
        </View>

        <View style={styles.content}>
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
            {venue.eventTypes.map((eventType) => (
              <View key={eventType} style={styles.tagItem}>
                <Text style={styles.tagText}>{eventType}</Text>
              </View>
            ))}
          </ScrollView>

          <View style={styles.organizerRow}>
            <Image source={{ uri: venue.organizerAvatar }} style={styles.orgAvatar} />
            <View style={{ flex: 1 }}>
              <Text style={styles.orgLabel}>Managed by</Text>
              <View style={styles.orgNameRow}>
                <Text style={styles.orgName}>{venue.organizerBusinessName || venue.organizerName}</Text>
                {venue.organizerVerified ? (
                  <Ionicons name="checkmark-circle" size={14} color={Colors.accentBlue} style={{ marginLeft: 4 }} />
                ) : null}
              </View>
            </View>
            {venue.organizerId ? (
              <TouchableOpacity
                style={styles.contactBtn}
                onPress={() =>
                  router.push({
                    pathname: '/enquiry/new' as any,
                    params: {
                      organizerId: venue.organizerId,
                      venueId: venue.id,
                      organizerName: venue.organizerBusinessName || venue.organizerName,
                    },
                  })
                }>
                <Text style={styles.contactBtnText}>Contact</Text>
              </TouchableOpacity>
            ) : null}
          </View>

          <View style={styles.divider} />

          <Accordion title="Full Description">
            <Text style={styles.descText}>{venue.description || 'More details coming soon.'}</Text>
          </Accordion>
          <Accordion title="Includes">
            <Text style={styles.descText}>{includesText}</Text>
          </Accordion>
          <Accordion title="Rules & Policies">
            <Text style={styles.descText}>{policyText}</Text>
          </Accordion>
          <Accordion title="Location">
            <Text style={styles.descText}>{venue.location}</Text>
          </Accordion>

          <View style={styles.divider} />

          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Highlighted Reviews</Text>
            <TouchableOpacity
              onPress={() => router.push({ pathname: '/venue/[id]/reviews' as any, params: { id: venue.id } })}>
              <Text style={styles.seeAll}>See all reviews</Text>
            </TouchableOpacity>
          </View>

          {reviews.length ? (
            reviews.map((review) => (
              <View key={review.id} style={styles.reviewCard}>
                <View style={styles.reviewHeader}>
                  <View style={[styles.avatarCircle, { backgroundColor: Colors.accent }]}>
                    <Text style={styles.avatarInitial}>{review.customerInitials || review.customerName.charAt(0)}</Text>
                  </View>
                  <View style={styles.reviewUser}>
                    <Text style={styles.reviewName}>{review.customerName}</Text>
                    <Text style={styles.reviewMeta}>{review.customerCity} • {review.date}</Text>
                  </View>
                </View>
                <StarRating rating={review.rating} size={10} />
                <Text style={styles.reviewBody}>{review.text}</Text>
                {review.isVerified ? <Text style={styles.verifiedBadge}>Verified Booking</Text> : null}
                {review.organizerReply?.text ? (
                  <View style={styles.replyBox}>
                    <Text style={styles.replyLabel}>Organizer reply</Text>
                    <Text style={styles.replyText}>{review.organizerReply.text}</Text>
                  </View>
                ) : null}
              </View>
            ))
          ) : (
            <Text style={styles.emptyReviews}>No reviews yet.</Text>
          )}

          {recommendations.length ? (
            <>
              <Text style={[styles.sectionTitle, { marginTop: 32 }]}>You might also like</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -16, paddingHorizontal: 16 }}>
                {recommendations.map((item) => (
                  <VenueCard
                    key={item.id}
                    venue={item}
                    isWishlisted={isVenueWishlisted(item.id)}
                    onToggleWishlist={() => void toggleVenue(item.id)}
                    onPress={() => router.push({ pathname: '/venue/[id]' as any, params: { id: item.id } })}
                  />
                ))}
              </ScrollView>
            </>
          ) : null}
        </View>
      </ScrollView>

      <BlurView intensity={80} tint="dark" style={[styles.stickyBottom, { paddingBottom: Math.max(insets.bottom, 16) }]}>
        <View style={styles.bottomInfo}>
          <Text style={styles.priceLabel}>From</Text>
          <Text style={styles.priceValue}>{formatCurrency(venue.pricePerEvent)}</Text>
          <Text style={styles.priceUnit}>per event</Text>
        </View>
        <TouchableOpacity style={styles.ctaBtn} onPress={() => setShowBookingSheet(true)}>
          <Text style={styles.ctaText}>Check Availability</Text>
        </TouchableOpacity>
      </BlurView>

      <BookingBottomSheet
        visible={showBookingSheet}
        venue={venue}
        onClose={() => setShowBookingSheet(false)}
        showToast={showToast}
        onSuccess={() => {
          void loadVenue();
          router.push('/(tabs)/bookings' as any);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },
  carouselContainer: { height: 360, width: '100%' },
  carouselImage: { width, height: 360 },
  headerOverlay: { position: 'absolute', left: 0, right: 0, flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 16 },
  headerBtn: { width: 44, height: 44, borderRadius: 22, overflow: 'hidden' },
  headerRight: { flexDirection: 'row' },
  blurBtn: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  indicatorWrapper: { position: 'absolute', bottom: 20, left: 0, right: 0, alignItems: 'center' },
  indicators: { flexDirection: 'row', alignItems: 'center' },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.4)', marginHorizontal: 4 },
  activeDot: { backgroundColor: 'white', width: 8, height: 8 },
  countBadge: { position: 'absolute', right: 20, backgroundColor: 'rgba(0,0,0,0.5)', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 },
  countText: { color: 'white', fontSize: 12, fontFamily: 'Inter_600SemiBold' },
  content: { padding: 16 },
  title: { color: 'white', fontSize: 28, fontFamily: 'Outfit_700Bold', marginBottom: 8 },
  ratingRow: { marginBottom: 16 },
  tagsRow: { flexDirection: 'row', marginBottom: 24 },
  tagItem: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.surface, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10, marginRight: 8, borderWidth: 1, borderColor: Colors.border },
  tagText: { color: 'white', fontSize: 13, fontFamily: 'Inter_500Medium', marginLeft: 6 },
  organizerRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  orgAvatar: { width: 44, height: 44, borderRadius: 22, marginRight: 12 },
  orgLabel: { color: Colors.textSecondary, fontSize: 11, fontFamily: 'Inter_400Regular' },
  orgNameRow: { flexDirection: 'row', alignItems: 'center' },
  orgName: { color: 'white', fontSize: 16, fontFamily: 'Inter_600SemiBold' },
  contactBtn: { paddingHorizontal: 14, paddingVertical: 10, borderRadius: 999, backgroundColor: Colors.surfaceHigh, borderWidth: 1, borderColor: Colors.border },
  contactBtnText: { color: Colors.accent, fontFamily: 'Inter_600SemiBold', fontSize: 13 },
  divider: { height: 1, backgroundColor: 'rgba(255,255,255,0.05)', marginVertical: 20 },
  accordion: { backgroundColor: Colors.surface, borderRadius: 16, marginBottom: 12, borderWidth: 1, borderColor: Colors.border, overflow: 'hidden' },
  accordionHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16 },
  accordionTitle: { color: 'white', fontSize: 16, fontFamily: 'Inter_600SemiBold' },
  accordionContent: { paddingHorizontal: 16, paddingBottom: 16 },
  descText: { color: Colors.textSecondary, fontSize: 14, fontFamily: 'Inter_400Regular', lineHeight: 21 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  sectionTitle: { color: 'white', fontSize: 20, fontFamily: 'Outfit_700Bold' },
  seeAll: { color: Colors.accent, fontSize: 13, fontFamily: 'Inter_600SemiBold' },
  reviewCard: { backgroundColor: Colors.surface, borderRadius: 18, padding: 16, borderWidth: 1, borderColor: Colors.border, marginBottom: 14 },
  reviewHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  avatarCircle: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  avatarInitial: { color: 'white', fontFamily: 'Outfit_700Bold', fontSize: 16 },
  reviewUser: { flex: 1 },
  reviewName: { color: 'white', fontFamily: 'Inter_600SemiBold', fontSize: 15 },
  reviewMeta: { color: Colors.textSecondary, fontFamily: 'Inter_400Regular', fontSize: 12, marginTop: 2 },
  reviewBody: { color: Colors.textPrimary, fontFamily: 'Inter_400Regular', fontSize: 14, lineHeight: 20, marginTop: 10 },
  verifiedBadge: { color: Colors.success, fontFamily: 'Inter_500Medium', fontSize: 12, marginTop: 10 },
  replyBox: { marginTop: 12, padding: 12, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.03)', borderLeftWidth: 3, borderLeftColor: Colors.accent },
  replyLabel: { color: Colors.accent, fontFamily: 'Inter_600SemiBold', fontSize: 12, marginBottom: 4 },
  replyText: { color: Colors.textSecondary, fontFamily: 'Inter_400Regular', fontSize: 13, lineHeight: 18 },
  emptyReviews: { color: Colors.textSecondary, fontFamily: 'Inter_400Regular', fontSize: 14 },
  stickyBottom: { position: 'absolute', bottom: 0, left: 0, right: 0, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingTop: 16, borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.06)' },
  bottomInfo: { flex: 1 },
  priceLabel: { color: Colors.textSecondary, fontFamily: 'Inter_500Medium', fontSize: 11 },
  priceValue: { color: Colors.textPrimary, fontFamily: 'Outfit_700Bold', fontSize: 24, marginTop: 2 },
  priceUnit: { color: Colors.textSecondary, fontFamily: 'Inter_400Regular', fontSize: 12 },
  ctaBtn: { backgroundColor: Colors.accent, borderRadius: 999, paddingHorizontal: 18, paddingVertical: 14 },
  ctaText: { color: Colors.bg, fontFamily: 'Inter_700Bold', fontSize: 14 },
  stateWrapper: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24, gap: 12 },
  stateText: { color: Colors.textSecondary, fontFamily: 'Inter_500Medium', fontSize: 14, textAlign: 'center' },
});
