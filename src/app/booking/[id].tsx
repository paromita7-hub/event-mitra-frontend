import React, { useCallback, useState } from 'react';
import { Linking, Modal, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';

import { Colors } from '../../constants/colors';
import { bookingService } from '../../services/bookingService';
import type { CustomerBooking } from '../../types/customer';
import { AuthButton } from '../../components/auth/AuthButton';
import { DetailSkeleton } from '../../components/SkeletonLoader';
import { formatCurrency, formatDate } from '../../utils/format';
import { useToast } from '../../contexts/ToastContext';

export default function BookingDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const { showToast } = useToast();
  const [booking, setBooking] = useState<CustomerBooking | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);

  const loadBooking = useCallback(async () => {
    if (!id) return;
    try {
      setError(null);
      const data = await bookingService.getBookingById(id);
      setBooking(data);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'Unable to load booking.');
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useFocusEffect(
    useCallback(() => {
      setIsLoading(true);
      void loadBooking();
    }, [loadBooking]),
  );

  if (isLoading) {
    return (
      <View style={styles.container}>
        <DetailSkeleton />
      </View>
    );
  }

  if (!booking || error) {
    return (
      <View style={styles.container}>
        <View style={styles.centerState}>
          <Feather name="alert-circle" size={48} color={Colors.error} />
          <Text style={styles.centerText}>{error || 'Booking not found.'}</Text>
          <AuthButton label="Try Again" onPress={() => void loadBooking()} variant="secondary" />
        </View>
      </View>
    );
  }

  const statusLabel =
    booking.status === 'pending_approval'
      ? 'Awaiting organizer confirmation'
      : booking.status === 'confirmed'
        ? 'Confirmed'
        : booking.status === 'completed'
          ? 'Event completed'
          : 'Booking cancelled';

  return (
    <ScrollView style={[styles.container, { paddingTop: insets.top + 10 }]} contentContainerStyle={{ paddingBottom: 40 }}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Feather name="chevron-left" size={24} color="white" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Booking Details</Text>
      </View>

      <View style={[styles.banner, booking.status === 'cancelled' && styles.bannerCancelled]}>
        <Text style={styles.bannerText}>{statusLabel}</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.label}>Booking Reference</Text>
        <Text style={styles.ref}>{booking.bookingRef}</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.title}>{booking.venueName}</Text>
        <Text style={styles.meta}>{booking.eventType}</Text>
        <Text style={styles.meta}>{formatDate(booking.rawEventDate)} {booking.eventTime ? `· ${booking.eventTime}` : ''}</Text>
        <Text style={styles.meta}>{booking.guestCount || 0} guests</Text>
        {booking.specialRequests ? <Text style={styles.special}>“{booking.specialRequests}”</Text> : null}
      </View>

      <View style={styles.card}>
        <Text style={styles.label}>Venue Details</Text>
        <Text style={styles.meta}>{booking.venueAddress || booking.venueCity}</Text>
        {booking.venueAddress ? (
          <TouchableOpacity onPress={() => void Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(booking.venueAddress || '')}`)}>
            <Text style={styles.link}>Get Directions</Text>
          </TouchableOpacity>
        ) : null}
      </View>

      <View style={styles.card}>
        <Text style={styles.label}>Organizer Details</Text>
        <Text style={styles.meta}>{booking.organizerName || 'Organizer'}</Text>
        {booking.organizerPhone ? (
          <TouchableOpacity onPress={() => void Linking.openURL(`tel:${booking.organizerPhone}`)}>
            <Text style={styles.link}>Call Organizer</Text>
          </TouchableOpacity>
        ) : null}
        {booking.organizerId ? (
          <TouchableOpacity
            onPress={() =>
              router.push({
                pathname: '/enquiry/new' as any,
                params: {
                  organizerId: booking.organizerId,
                  venueId: booking.venueId,
                  organizerName: booking.organizerName,
                },
              })
            }>
            <Text style={styles.link}>Send Enquiry</Text>
          </TouchableOpacity>
        ) : null}
      </View>

      {booking.pricing ? (
        <View style={styles.card}>
          <Text style={styles.label}>Payment Summary</Text>
          <Text style={styles.meta}>Venue charge: {formatCurrency(booking.pricing.venueCharge)}</Text>
          <Text style={styles.meta}>Platform secure fee: {formatCurrency(booking.pricing.platformCommission)}</Text>
          <Text style={styles.meta}>Total: {formatCurrency(booking.pricing.totalAmount)}</Text>
          <Text style={styles.meta}>Advance paid: {formatCurrency(booking.payment?.advancePaid || 0)}</Text>
          <Text style={styles.meta}>Balance due: {formatCurrency(booking.payment?.balanceDue || 0)}</Text>
        </View>
      ) : null}

      {booking.timeline?.length ? (
        <View style={styles.card}>
          <Text style={styles.label}>Timeline</Text>
          {booking.timeline.map((item, index) => (
            <Text key={`${item.event}-${index}`} style={styles.meta}>
              • {item.event} — {formatDate(item.timestamp)}
            </Text>
          ))}
        </View>
      ) : null}

      {(booking.status === 'pending_approval' || booking.status === 'confirmed') ? (
        <View style={{ paddingHorizontal: 16 }}>
          <AuthButton
            label={booking.status === 'pending_approval' ? 'Cancel Request' : 'Cancel Booking'}
            variant="secondary"
            onPress={() => setShowCancelConfirm(true)}
          />
        </View>
      ) : null}

      {booking.status === 'completed' ? (
        <View style={{ paddingHorizontal: 16 }}>
          <AuthButton
            label="Rate Your Experience"
            onPress={() => router.push(`/venue/${booking.venueId}/reviews?bookingId=${booking.id}&write=true` as any)}
          />
        </View>
      ) : null}

      <Modal
        visible={showCancelConfirm}
        transparent
        animationType="fade"
        onRequestClose={() => setShowCancelConfirm(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Cancel booking?</Text>
            <Text style={styles.modalSubtitle}>Are you sure you want to cancel this booking?</Text>
            <View style={styles.modalActions}>
              <AuthButton
                label="Keep Booking"
                variant="secondary"
                onPress={() => setShowCancelConfirm(false)}
                style={styles.modalBtn}
              />
              <AuthButton
                label={isCancelling ? 'Cancelling...' : 'Cancel Booking'}
                onPress={async () => {
                  if (!booking) return;
                  try {
                    setIsCancelling(true);
                    await bookingService.cancelBooking(booking.id, 'Customer requested');
                    showToast('Booking cancelled', 'success');
                    router.replace('/(tabs)/bookings' as any);
                  } finally {
                    setIsCancelling(false);
                    setShowCancelConfirm(false);
                  }
                }}
                loading={isCancelling}
                style={[styles.modalBtn, styles.modalDangerBtn]}
              />
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, marginBottom: 16 },
  backBtn: { width: 42, height: 42, borderRadius: 21, justifyContent: 'center', alignItems: 'center', backgroundColor: Colors.surface, marginRight: 12 },
  headerTitle: { color: Colors.textPrimary, fontFamily: 'Outfit_700Bold', fontSize: 26 },
  banner: { marginHorizontal: 16, backgroundColor: 'rgba(52,199,89,0.16)', borderRadius: 16, padding: 14, marginBottom: 16 },
  bannerCancelled: { backgroundColor: 'rgba(255,59,48,0.16)' },
  bannerText: { color: Colors.textPrimary, fontFamily: 'Inter_600SemiBold', fontSize: 14 },
  card: { marginHorizontal: 16, marginBottom: 14, backgroundColor: Colors.surface, borderRadius: 18, borderWidth: 1, borderColor: Colors.border, padding: 16 },
  title: { color: Colors.textPrimary, fontFamily: 'Outfit_700Bold', fontSize: 20, marginBottom: 6 },
  label: { color: Colors.textSecondary, fontFamily: 'Inter_600SemiBold', fontSize: 13, marginBottom: 8, textTransform: 'uppercase' },
  ref: { color: Colors.textPrimary, fontFamily: 'Inter_700Bold', fontSize: 18 },
  meta: { color: Colors.textSecondary, fontFamily: 'Inter_400Regular', fontSize: 14, lineHeight: 20, marginBottom: 4 },
  special: { color: Colors.textMuted, fontFamily: 'Inter_400Regular', fontSize: 14, marginTop: 8, fontStyle: 'italic' },
  link: { color: Colors.accent, fontFamily: 'Inter_600SemiBold', fontSize: 13, marginTop: 8 },
  centerState: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24, gap: 12 },
  centerText: { color: Colors.textSecondary, fontFamily: 'Inter_500Medium', fontSize: 14, textAlign: 'center' },
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.45)',
    paddingHorizontal: 24,
  },
  modalCard: {
    width: '100%',
    backgroundColor: Colors.surface,
    borderRadius: 18,
    padding: 20,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  modalTitle: {
    color: Colors.textPrimary,
    fontFamily: 'Outfit_700Bold',
    fontSize: 20,
    marginBottom: 8,
  },
  modalSubtitle: {
    color: Colors.textSecondary,
    fontFamily: 'Inter_400Regular',
    fontSize: 13,
    marginBottom: 16,
  },
  modalActions: {
    gap: 10,
  },
  modalBtn: {
    width: '100%',
  },
  modalDangerBtn: {
    backgroundColor: Colors.error,
    borderColor: Colors.error,
  },
});
