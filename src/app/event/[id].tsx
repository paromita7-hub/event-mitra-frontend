import React, { useCallback, useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  Dimensions,
  RefreshControl,
  Share,
} from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { Feather, Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';

import { Colors } from '../../constants/colors';
import { Badge } from '../../components/Badge';
import { EventCard } from '../../components/EventCard';
import { AuthButton } from '../../components/auth/AuthButton';
import { DetailSkeleton } from '../../components/SkeletonLoader';
import { TicketPurchaseBottomSheet } from '../../components/TicketPurchaseBottomSheet';
import { eventService } from '../../services/eventService';
import { reviewService } from '../../services/reviewService';
import { ticketService } from '../../services/ticketService';
import type { CustomerEvent, CustomerReview } from '../../types/customer';
import { formatCurrency } from '../../utils/format';
import { useWishlist } from '../../contexts/WishlistContext';
import { useToast } from '../../contexts/ToastContext';
import { StarRating } from '../../components/StarRating';

const { width } = Dimensions.get('window');

export default function EventDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const { isEventWishlisted, toggleEvent } = useWishlist();
  const { showToast } = useToast();
  const [event, setEvent] = useState<CustomerEvent | null>(null);
  const [reviews, setReviews] = useState<CustomerReview[]>([]);
  const [relatedEvents, setRelatedEvents] = useState<CustomerEvent[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [isPurchasing, setIsPurchasing] = useState(false);
  const [showSheet, setShowSheet] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [quantities, setQuantities] = useState<Record<number, number>>({});

  const loadEvent = useCallback(async () => {
    if (!id) return;
    try {
      setError(null);
      const eventResponse = await eventService.getEventById(id);
      setEvent(eventResponse.event);

      const [reviewResponse, related] = await Promise.all([
        reviewService.getEventReviews(id, { limit: 3 }),
        eventService.getEvents({
          city: eventResponse.event.city,
          category: eventResponse.event.category,
          limit: 5,
        }),
      ]);
      setReviews(reviewResponse.reviews);
      setRelatedEvents(related.events.filter((item) => item.id !== id).slice(0, 5));
      setQuantities({});
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'Unable to load event.');
    } finally {
      setIsLoading(false);
      setRefreshing(false);
    }
  }, [id]);

  useFocusEffect(
    useCallback(() => {
      setIsLoading(true);
      void loadEvent();
    }, [loadEvent]),
  );

  const minTicketPrice = useMemo(() => {
    if (!event?.ticketTypes.length) return 0;
    return Math.min(...event.ticketTypes.map((ticket) => ticket.price));
  }, [event]);

  const totalAmount = useMemo(
    () =>
      event?.ticketTypes.reduce((sum, ticket, index) => sum + ticket.price * (quantities[index] || 0), 0) || 0,
    [event, quantities],
  );
  const totalCount = useMemo(() => Object.values(quantities).reduce((sum, count) => sum + count, 0), [quantities]);
  const purchaseItems = useMemo(
    () =>
      event?.ticketTypes
        .map((ticket, index) => ({
          name: ticket.name,
          quantity: quantities[index] || 0,
          subtotal: ticket.price * (quantities[index] || 0),
        }))
        .filter((ticket) => ticket.quantity > 0) || [],
    [event, quantities],
  );

  const handlePurchase = async () => {
    if (!event) return;

    try {
      setIsPurchasing(true);
      await Promise.all(
        purchaseItems.map((item) =>
          ticketService.purchaseTickets({
            eventId: event.id,
            ticketTypeIndex: event.ticketTypes.findIndex((ticket) => ticket.name === item.name),
            quantity: item.quantity,
          }),
        ),
      );
      setShowSheet(false);
      showToast('Tickets booked! Check My Tickets', 'success');
      router.push('/(tabs)/tickets' as any);
    } catch (purchaseError) {
      showToast(purchaseError instanceof Error ? purchaseError.message : 'Unable to complete purchase.', 'error');
      void loadEvent();
    } finally {
      setIsPurchasing(false);
    }
  };

  if (isLoading) {
    return (
      <View style={styles.container}>
        <DetailSkeleton />
      </View>
    );
  }

  if (!event || error) {
    return (
      <View style={styles.container}>
        <View style={styles.stateWrapper}>
          <Feather name="alert-circle" size={48} color={Colors.error} />
          <Text style={styles.stateText}>{error || 'Event not found.'}</Text>
          <AuthButton label="Try Again" onPress={() => void loadEvent()} variant="secondary" />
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
              void loadEvent();
            }}
            tintColor={Colors.accent}
            colors={[Colors.accent]}
          />
        }>
        <View style={styles.imageHeader}>
          <Image source={{ uri: event.coverImage }} style={styles.headerImage} />
          <LinearGradient colors={['rgba(0,0,0,0.45)', 'transparent', Colors.bg]} style={StyleSheet.absoluteFill} />

          <View style={[styles.navHeader, { paddingTop: insets.top + 10 }]}>
            <TouchableOpacity style={styles.navBtn} onPress={() => router.back()}>
              <BlurView intensity={20} tint="dark" style={styles.blurBtn}>
                <Feather name="chevron-left" size={24} color="white" />
              </BlurView>
            </TouchableOpacity>
            <View style={styles.navHeaderRight}>
              <TouchableOpacity
                style={styles.navBtn}
                onPress={() =>
                  void Share.share({
                    message: `${event.title} on ${event.date}! Get tickets on EventMitra from ${formatCurrency(minTicketPrice)}.`,
                  })
                }>
                <BlurView intensity={20} tint="dark" style={styles.blurBtn}>
                  <Feather name="share-2" size={20} color="white" />
                </BlurView>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.navBtn, { marginLeft: 10 }]} onPress={() => void toggleEvent(event.id)}>
                <BlurView intensity={20} tint="dark" style={styles.blurBtn}>
                  <Feather name="heart" size={20} color={isEventWishlisted(event.id) ? Colors.accent : 'white'} />
                </BlurView>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        <View style={styles.content}>
          <View style={styles.categoryRow}>
            <Badge label={event.category} type="accent" />
          </View>
          <Text style={styles.title}>{event.title}</Text>
          <View style={styles.ratingRow}>
            <StarRating rating={event.rating} count={event.reviewCount} />
          </View>

          <View style={styles.infoBox}>
            <View style={styles.infoItem}>
              <View style={styles.infoIcon}>
                <Feather name="calendar" size={18} color={Colors.accent} />
              </View>
              <View>
                <Text style={styles.infoLabel}>Date & Time</Text>
                <Text style={styles.infoValue}>{event.date} • {event.time}</Text>
              </View>
            </View>

            <View style={styles.infoItem}>
              <View style={styles.infoIcon}>
                <Ionicons name="location-outline" size={18} color={Colors.accent} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.infoLabel}>Venue</Text>
                <Text style={styles.infoValue}>{event.venue}, {event.city}</Text>
              </View>
            </View>
          </View>

          <Text style={styles.sectionTitle}>About this Event</Text>
          <Text style={styles.descText}>{event.description || 'Event details coming soon.'}</Text>

          <Text style={styles.sectionTitle}>Select Tickets</Text>
          <View style={styles.ticketCard}>
            {event.ticketTypes.map((ticket, index) => {
              const remaining = ticket.totalSeats - ticket.soldSeats;
              const quantity = quantities[index] || 0;
              const soldOut = remaining <= 0;

              return (
                <View key={`${ticket.name}-${index}`} style={styles.ticketRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.ticketTypeName}>{ticket.name}</Text>
                    <Text style={styles.ticketPrice}>
                      {formatCurrency(ticket.price)} {remaining < 20 ? `(${remaining} left)` : ''}
                    </Text>
                    {soldOut ? <Text style={styles.soldOut}>Sold Out</Text> : remaining < 10 ? <Text style={styles.almostFull}>Almost Full</Text> : null}
                  </View>
                  <View style={styles.stepperControls}>
                    <TouchableOpacity
                      style={[styles.stepBtn, quantity === 0 && styles.stepBtnDisabled]}
                      onPress={() => setQuantities((current) => ({ ...current, [index]: Math.max(0, quantity - 1) }))}
                      disabled={quantity === 0}>
                      <Feather name="minus" size={18} color={quantity === 0 ? Colors.textMuted : Colors.accent} />
                    </TouchableOpacity>
                    <Text style={styles.stepCount}>{quantity}</Text>
                    <TouchableOpacity
                      style={[styles.stepBtn, soldOut && styles.stepBtnDisabled]}
                      onPress={() => setQuantities((current) => ({ ...current, [index]: Math.min(remaining, quantity + 1) }))}
                      disabled={soldOut}>
                      <Feather name="plus" size={18} color={soldOut ? Colors.textMuted : Colors.accent} />
                    </TouchableOpacity>
                  </View>
                </View>
              );
            })}
          </View>

          <View style={styles.reviewHeader}>
            <Text style={styles.sectionTitle}>Recent Reviews</Text>
            <TouchableOpacity onPress={() => router.push({ pathname: '/event/[id]/reviews' as any, params: { id: event.id } })}>
              <Text style={styles.seeAll}>See all reviews</Text>
            </TouchableOpacity>
          </View>
          {reviews.length ? (
            reviews.map((review) => (
              <View key={review.id} style={styles.reviewCard}>
                <Text style={styles.reviewName}>{review.customerName}</Text>
                <StarRating rating={review.rating} size={10} />
                <Text style={styles.reviewBody}>{review.text}</Text>
              </View>
            ))
          ) : (
            <Text style={styles.emptyText}>No reviews yet.</Text>
          )}

          {relatedEvents.length ? (
            <>
              <Text style={[styles.sectionTitle, { marginTop: 28 }]}>You might also like</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -16, paddingHorizontal: 16 }}>
                {relatedEvents.map((item) => (
                  <EventCard
                    key={item.id}
                    event={item}
                    isWishlisted={isEventWishlisted(item.id)}
                    onToggleWishlist={() => void toggleEvent(item.id)}
                    onPress={() => router.push({ pathname: '/event/[id]' as any, params: { id: item.id } })}
                  />
                ))}
              </ScrollView>
            </>
          ) : null}
        </View>
      </ScrollView>

      <BlurView intensity={80} tint="dark" style={[styles.stickyBottom, { paddingBottom: Math.max(insets.bottom, 16) }]}>
        <View style={styles.bottomInfo}>
          <Text style={styles.totalLabel}>{formatCurrency(totalAmount)}</Text>
          <Text style={styles.totalSubLabel}>for {totalCount} ticket(s)</Text>
        </View>
        <TouchableOpacity
          style={[styles.buyBtn, totalAmount === 0 && { opacity: 0.5 }]}
          disabled={totalAmount === 0}
          onPress={() => setShowSheet(true)}>
          <Text style={styles.buyText}>Buy Tickets</Text>
        </TouchableOpacity>
      </BlurView>

      <TicketPurchaseBottomSheet
        visible={showSheet}
        items={purchaseItems}
        total={totalAmount}
        loading={isPurchasing}
        onClose={() => setShowSheet(false)}
        onConfirm={() => void handlePurchase()}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },
  imageHeader: { height: 300 },
  headerImage: { ...StyleSheet.absoluteFillObject },
  navHeader: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 16 },
  navBtn: { width: 44, height: 44, borderRadius: 22, overflow: 'hidden' },
  navHeaderRight: { flexDirection: 'row' },
  blurBtn: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  content: { padding: 16, marginTop: -40 },
  categoryRow: { marginBottom: 12 },
  title: { color: 'white', fontSize: 28, fontFamily: 'Outfit_700Bold', marginBottom: 10 },
  ratingRow: { marginBottom: 16 },
  infoBox: { backgroundColor: Colors.surface, borderRadius: 16, padding: 16, borderWidth: 1, borderColor: Colors.border, marginBottom: 24 },
  infoItem: { flexDirection: 'row', alignItems: 'center', marginBottom: 16 },
  infoIcon: { width: 36, height: 36, borderRadius: 10, backgroundColor: 'rgba(201, 168, 76, 0.1)', justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  infoLabel: { color: Colors.textSecondary, fontSize: 11, fontFamily: 'Inter_400Regular' },
  infoValue: { color: 'white', fontSize: 14, fontFamily: 'Inter_600SemiBold' },
  sectionTitle: { color: 'white', fontSize: 20, fontFamily: 'Outfit_700Bold', marginBottom: 12 },
  descText: { color: Colors.textSecondary, fontSize: 15, fontFamily: 'Inter_400Regular', lineHeight: 22, marginBottom: 24 },
  ticketCard: { backgroundColor: Colors.surface, borderRadius: 16, padding: 16, borderWidth: 1, borderColor: Colors.border },
  ticketRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  ticketTypeName: { color: 'white', fontSize: 16, fontFamily: 'Inter_600SemiBold' },
  ticketPrice: { color: Colors.textSecondary, fontSize: 13, fontFamily: 'Inter_400Regular', marginTop: 4 },
  soldOut: { color: Colors.error, fontSize: 12, fontFamily: 'Inter_600SemiBold', marginTop: 6 },
  almostFull: { color: Colors.warning, fontSize: 12, fontFamily: 'Inter_600SemiBold', marginTop: 6 },
  stepperControls: { flexDirection: 'row', alignItems: 'center' },
  stepBtn: { width: 38, height: 38, borderRadius: 19, backgroundColor: Colors.surfaceHigh, justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: Colors.border },
  stepBtnDisabled: { opacity: 0.5 },
  stepCount: { color: 'white', fontSize: 18, fontFamily: 'Outfit_700Bold', width: 38, textAlign: 'center' },
  reviewHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 24 },
  seeAll: { color: Colors.accent, fontSize: 13, fontFamily: 'Inter_600SemiBold' },
  reviewCard: { backgroundColor: Colors.surface, borderRadius: 16, padding: 14, borderWidth: 1, borderColor: Colors.border, marginBottom: 12 },
  reviewName: { color: 'white', fontFamily: 'Inter_600SemiBold', fontSize: 15, marginBottom: 8 },
  reviewBody: { color: Colors.textSecondary, fontFamily: 'Inter_400Regular', fontSize: 14, lineHeight: 20, marginTop: 10 },
  emptyText: { color: Colors.textSecondary, fontFamily: 'Inter_400Regular', fontSize: 14 },
  stickyBottom: { position: 'absolute', bottom: 0, left: 0, right: 0, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingTop: 16, borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.06)' },
  bottomInfo: { flex: 1 },
  totalLabel: { color: Colors.textPrimary, fontFamily: 'Outfit_700Bold', fontSize: 24 },
  totalSubLabel: { color: Colors.textSecondary, fontFamily: 'Inter_400Regular', fontSize: 12 },
  buyBtn: { backgroundColor: Colors.accent, borderRadius: 999, paddingHorizontal: 18, paddingVertical: 14 },
  buyText: { color: Colors.bg, fontFamily: 'Inter_700Bold', fontSize: 14 },
  stateWrapper: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24, gap: 12 },
  stateText: { color: Colors.textSecondary, fontFamily: 'Inter_500Medium', fontSize: 14, textAlign: 'center' },
});
