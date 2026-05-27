import React, { useCallback, useMemo, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Linking, Modal, TextInput, ActivityIndicator, Alert } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useFocusEffect } from '@react-navigation/native';

import { Colors } from '../../../constants/colors';
import { getOrganizerBooking, confirmOrganizerBooking, declineOrganizerBooking, completeOrganizerBooking, cancelOrganizerBooking, organizerMappers } from '../../../services/organizerApi';
import { useOrganizerStackScrollPadding } from '../../../hooks/useOrganizerTabBarInsets';

export default function BookingDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const scrollPaddingBottom = useOrganizerStackScrollPadding(32);
  const router = useRouter();
  const [booking, setBooking] = useState<Awaited<ReturnType<typeof getOrganizerBooking>> | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reasonModal, setReasonModal] = useState<'decline' | 'cancel' | null>(null);
  const [reason, setReason] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const loadBooking = useCallback(async () => {
    if (!id) return;
    try {
      setError(null);
      const data = await getOrganizerBooking(id);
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

  const uiBooking = useMemo(
    () => (booking ? organizerMappers.mapBooking(booking) : null),
    [booking],
  );

  const handlePrimaryAction = async () => {
    if (!booking) return;

    try {
      setIsSaving(true);
      if (booking.status === 'pending_approval') {
        const updated = await confirmOrganizerBooking(booking._id);
        setBooking(updated);
      } else if (booking.status === 'confirmed') {
        const updated = await completeOrganizerBooking(booking._id);
        setBooking(updated);
      }
    } catch (actionError) {
      Alert.alert('Unable to update booking', actionError instanceof Error ? actionError.message : 'Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  const submitReasonAction = async () => {
    if (!booking || !reason.trim() || !reasonModal) {
      Alert.alert('Reason required', 'Please add a short reason to continue.');
      return;
    }

    try {
      setIsSaving(true);
      const updated =
        reasonModal === 'decline'
          ? await declineOrganizerBooking(booking._id, reason.trim())
          : await cancelOrganizerBooking(booking._id, reason.trim());
      setBooking(updated);
      setReason('');
      setReasonModal(null);
    } catch (actionError) {
      Alert.alert('Unable to update booking', actionError instanceof Error ? actionError.message : 'Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  const customer =
    booking && typeof booking.customer !== 'string' ? booking.customer : null;
  const venue = booking && typeof booking.venue !== 'string' ? booking.venue : null;

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Feather name="arrow-left" size={24} color="white" />
        </TouchableOpacity>
        <Text style={styles.title}>{booking?.bookingRef || 'Booking'}</Text>
        <TouchableOpacity style={styles.shareBtn} onPress={() => uiBooking && Linking.openURL(`mailto:${customer?.email || ''}`)}>
          <Feather name="mail" size={20} color="white" />
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: scrollPaddingBottom }}>
        {isLoading ? (
          <View style={styles.centerState}>
            <ActivityIndicator color={Colors.accent} />
            <Text style={styles.stateText}>Loading booking...</Text>
          </View>
        ) : error || !booking || !uiBooking ? (
          <View style={styles.centerState}>
            <Text style={styles.stateText}>{error || 'Booking not found.'}</Text>
          </View>
        ) : (
          <>
            <View
              style={[
                styles.statusBanner,
                uiBooking.status === 'Pending Approval' && styles.pendingBanner,
                uiBooking.status === 'Cancelled' && styles.cancelledBanner,
                (uiBooking.status === 'Confirmed' || uiBooking.status === 'Completed') && styles.successBanner,
              ]}
            >
              <View>
                <Text style={styles.statusText}>{uiBooking.status}</Text>
                <Text style={styles.statusBannerSubtitle}>Event on {uiBooking.eventDate}</Text>
              </View>
              <Feather
                name={uiBooking.status === 'Pending Approval' ? 'clock' : uiBooking.status === 'Cancelled' ? 'x-circle' : 'check-circle'}
                size={32}
                color={uiBooking.status === 'Cancelled' ? Colors.error : uiBooking.status === 'Pending Approval' ? Colors.warning : Colors.success}
              />
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Customer Details</Text>
              <View style={styles.card}>
                <View style={styles.customerRow}>
                  <View style={[styles.avatar, { backgroundColor: Colors.accent }]}>
                    <Text style={styles.avatarText}>{uiBooking.customerAvatar}</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.customerName}>{uiBooking.customerName}</Text>
                    <Text style={styles.customerMeta}>{customer?.city || 'Verified customer'}</Text>
                  </View>
                </View>

                <View style={styles.actionRow}>
                  {customer?.phone ? (
                    <TouchableOpacity style={styles.contactBtn} onPress={() => Linking.openURL(`tel:${customer.phone}`)}>
                      <Feather name="phone" size={18} color="white" />
                      <Text style={styles.contactText}>Call</Text>
                    </TouchableOpacity>
                  ) : null}
                  {customer?.email ? (
                    <TouchableOpacity style={styles.contactBtn} onPress={() => Linking.openURL(`mailto:${customer.email}`)}>
                      <Feather name="mail" size={18} color="white" />
                      <Text style={styles.contactText}>Email</Text>
                    </TouchableOpacity>
                  ) : null}
                </View>
              </View>
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Event Details</Text>
              <View style={styles.card}>
                <DetailItem icon="map-pin" label="Venue" value={venue?.name || uiBooking.venueName} />
                <DetailItem icon="tag" label="Event Type" value={booking.eventType} />
                <DetailItem icon="calendar" label="Date" value={uiBooking.eventDate} />
                <DetailItem icon="clock" label="Time" value={booking.eventTime || 'To be confirmed'} />
                <DetailItem icon="users" label="Guests" value={`${booking.guestCount} guests`} />
                {booking.specialRequests ? (
                  <View style={styles.requestBox}>
                    <Text style={styles.requestLabel}>Special Requests</Text>
                    <Text style={styles.requestValue}>{booking.specialRequests}</Text>
                  </View>
                ) : null}
              </View>
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Payment Summary</Text>
              <View style={styles.card}>
                <Row label="Venue Charge" value={`₹${booking.pricing.totalAmount.toLocaleString('en-IN')}`} />
                <Row label="Platform Fee" value={`₹${booking.pricing.platformCommission.toLocaleString('en-IN')}`} />
                <Row label="Your Payout" value={`₹${booking.pricing.organizerPayout.toLocaleString('en-IN')}`} highlight />
                <View style={styles.balanceCard}>
                  <View style={styles.balanceInfo}>
                    <Text style={styles.balanceLabel}>Advance Received</Text>
                    <Text style={styles.balanceValGreen}>₹{booking.payment.advancePaid.toLocaleString('en-IN')}</Text>
                  </View>
                  <View style={styles.balanceInfo}>
                    <Text style={styles.balanceLabel}>Balance Due</Text>
                    <Text style={styles.balanceValAmber}>₹{booking.payment.balanceDue.toLocaleString('en-IN')}</Text>
                  </View>
                </View>
              </View>
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Status Timeline</Text>
              <View style={styles.timeline}>
                {booking.timeline?.map((item, index) => (
                  <TimelineItem
                    key={`${item.event}-${item.timestamp}`}
                    title={item.event}
                    date={new Date(item.timestamp).toLocaleString('en-IN')}
                    completed
                    last={index === (booking.timeline?.length || 1) - 1}
                  />
                ))}
              </View>
            </View>

            <View style={styles.footerActions}>
              {booking.status === 'pending_approval' ? (
                <>
                  <TouchableOpacity style={[styles.actionBtn, { backgroundColor: Colors.accent }]} onPress={() => void handlePrimaryAction()}>
                    <Text style={styles.actionBtnText}>{isSaving ? 'Saving...' : 'Confirm Booking'}</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={[styles.actionBtn, styles.borderBtn, { borderColor: Colors.error }]} onPress={() => setReasonModal('decline')}>
                    <Text style={[styles.actionBtnText, { color: Colors.error }]}>Decline Booking</Text>
                  </TouchableOpacity>
                </>
              ) : booking.status === 'confirmed' ? (
                <>
                  <TouchableOpacity style={[styles.actionBtn, { backgroundColor: Colors.accent }]} onPress={() => void handlePrimaryAction()}>
                    <Text style={styles.actionBtnText}>{isSaving ? 'Saving...' : 'Mark as Completed'}</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={[styles.actionBtn, styles.borderBtn]} onPress={() => setReasonModal('cancel')}>
                    <Text style={[styles.actionBtnText, { color: Colors.error }]}>Cancel Booking</Text>
                  </TouchableOpacity>
                </>
              ) : null}
            </View>
          </>
        )}
      </ScrollView>

      <Modal visible={Boolean(reasonModal)} transparent animationType="slide" onRequestClose={() => setReasonModal(null)}>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalCard, { paddingBottom: insets.bottom + 20 }]}>
            <Text style={styles.modalTitle}>{reasonModal === 'decline' ? 'Decline booking' : 'Cancel booking'}</Text>
            <TextInput
              style={styles.reasonInput}
              value={reason}
              onChangeText={setReason}
              placeholder="Add a short reason"
              placeholderTextColor={Colors.textMuted}
              multiline
            />
            <View style={styles.modalActions}>
              <TouchableOpacity style={[styles.modalBtn, styles.modalBtnMuted]} onPress={() => setReasonModal(null)}>
                <Text style={styles.modalBtnMutedText}>Close</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.modalBtn, styles.modalBtnPrimary]} onPress={() => void submitReasonAction()}>
                <Text style={styles.modalBtnPrimaryText}>{isSaving ? 'Saving...' : 'Submit'}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const Row = ({ label, value, highlight = false }: { label: string; value: string; highlight?: boolean }) => (
  <View style={styles.paymentRow}>
    <Text style={highlight ? styles.payoutLabel : styles.paymentLabel}>{label}</Text>
    <Text style={highlight ? styles.payoutValue : styles.paymentValue}>{value}</Text>
  </View>
);

const DetailItem = ({ icon, label, value }: { icon: keyof typeof Feather.glyphMap; label: string; value: string }) => (
  <View style={styles.detailItem}>
    <View style={styles.detailIcon}>
      <Feather name={icon} size={16} color={Colors.accent} />
    </View>
    <View>
      <Text style={styles.detailLabel}>{label}</Text>
      <Text style={styles.detailValue}>{value}</Text>
    </View>
  </View>
);

const TimelineItem = ({ title, date, completed, last }: { title: string; date: string; completed?: boolean; last?: boolean }) => (
  <View style={styles.timelineItem}>
    <View style={styles.timelineLeft}>
      <View style={[styles.timelineDot, completed && { backgroundColor: Colors.accent }]}>
        {completed && <Feather name="check" size={10} color="white" />}
      </View>
      {!last && <View style={[styles.timelineLine, completed && { backgroundColor: Colors.accent }]} />}
    </View>
    <View style={styles.timelineRight}>
      <Text style={[styles.timelineTitle, completed && { color: 'white' }]}>{title}</Text>
      <Text style={styles.timelineDate}>{date}</Text>
    </View>
  </View>
);

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    gap: 16,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    flex: 1,
    color: 'white',
    fontSize: 20,
    fontFamily: 'Outfit_700Bold',
  },
  shareBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
  },
  centerState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  stateText: {
    color: Colors.textSecondary,
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
    marginTop: 12,
    textAlign: 'center',
  },
  statusBanner: {
    margin: 20,
    marginTop: 0,
    padding: 20,
    borderRadius: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
  },
  pendingBanner: {
    backgroundColor: 'rgba(255, 159, 10, 0.1)',
    borderColor: Colors.warning,
  },
  cancelledBanner: {
    backgroundColor: 'rgba(255, 59, 48, 0.1)',
    borderColor: Colors.error,
  },
  successBanner: {
    backgroundColor: 'rgba(52, 199, 89, 0.1)',
    borderColor: Colors.success,
  },
  statusText: {
    color: 'white',
    fontSize: 22,
    fontFamily: 'Outfit_700Bold',
  },
  statusBannerSubtitle: {
    color: Colors.textSecondary,
    marginTop: 4,
  },
  section: { marginHorizontal: 20, marginBottom: 20 },
  sectionTitle: {
    color: 'white',
    fontSize: 18,
    fontFamily: 'Outfit_700Bold',
    marginBottom: 12,
  },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  customerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  avatarText: {
    color: 'white',
    fontSize: 18,
    fontFamily: 'Outfit_700Bold',
  },
  customerName: {
    color: 'white',
    fontSize: 16,
    fontFamily: 'Inter_600SemiBold',
  },
  customerMeta: {
    color: Colors.textSecondary,
    fontSize: 13,
    marginTop: 2,
  },
  actionRow: {
    flexDirection: 'row',
    gap: 12,
  },
  contactBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: Colors.accent,
  },
  contactText: {
    color: 'white',
    fontFamily: 'Inter_600SemiBold',
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
    gap: 12,
  },
  detailIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: 'rgba(230, 81, 0, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  detailLabel: {
    color: Colors.textMuted,
    fontSize: 12,
  },
  detailValue: {
    color: 'white',
    fontSize: 14,
    fontFamily: 'Inter_500Medium',
    marginTop: 2,
  },
  requestBox: {
    backgroundColor: 'rgba(255,255,255,0.03)',
    borderRadius: 14,
    padding: 12,
    marginTop: 8,
  },
  requestLabel: {
    color: Colors.textMuted,
    fontSize: 12,
    marginBottom: 6,
  },
  requestValue: {
    color: Colors.textSecondary,
    fontSize: 14,
  },
  paymentRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  paymentLabel: {
    color: Colors.textSecondary,
    fontSize: 14,
  },
  paymentValue: {
    color: 'white',
    fontSize: 14,
    fontFamily: 'Inter_600SemiBold',
  },
  payoutLabel: {
    color: 'white',
    fontSize: 15,
    fontFamily: 'Inter_700Bold',
  },
  payoutValue: {
    color: Colors.accent,
    fontSize: 16,
    fontFamily: 'Outfit_700Bold',
  },
  balanceCard: {
    marginTop: 8,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  balanceInfo: {
    flex: 1,
  },
  balanceLabel: {
    color: Colors.textSecondary,
    fontSize: 12,
  },
  balanceValGreen: {
    color: Colors.success,
    fontSize: 16,
    fontFamily: 'Outfit_700Bold',
    marginTop: 4,
  },
  balanceValAmber: {
    color: Colors.warning,
    fontSize: 16,
    fontFamily: 'Outfit_700Bold',
    marginTop: 4,
  },
  timeline: {
    backgroundColor: Colors.surface,
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  timelineItem: {
    flexDirection: 'row',
  },
  timelineLeft: {
    alignItems: 'center',
    marginRight: 12,
  },
  timelineDot: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: Colors.surfaceHigh,
    justifyContent: 'center',
    alignItems: 'center',
  },
  timelineLine: {
    width: 2,
    flex: 1,
    backgroundColor: Colors.border,
    marginTop: 4,
  },
  timelineRight: {
    flex: 1,
    paddingBottom: 18,
  },
  timelineTitle: {
    color: Colors.textSecondary,
    fontSize: 14,
    fontFamily: 'Inter_500Medium',
  },
  timelineDate: {
    color: Colors.textMuted,
    fontSize: 12,
    marginTop: 4,
  },
  footerActions: {
    gap: 12,
    marginHorizontal: 20,
    marginBottom: 20,
  },
  actionBtn: {
    height: 52,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  borderBtn: {
    borderWidth: 1,
    borderColor: Colors.border,
  },
  actionBtnText: {
    color: 'white',
    fontSize: 15,
    fontFamily: 'Inter_700Bold',
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.7)',
  },
  modalCard: {
    backgroundColor: Colors.surfaceHigh,
    padding: 20,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
  },
  modalTitle: {
    color: 'white',
    fontSize: 20,
    fontFamily: 'Outfit_700Bold',
    marginBottom: 16,
  },
  reasonInput: {
    minHeight: 110,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
    color: 'white',
    padding: 14,
    textAlignVertical: 'top',
  },
  modalActions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 16,
  },
  modalBtn: {
    flex: 1,
    height: 48,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalBtnMuted: {
    borderWidth: 1,
    borderColor: Colors.border,
  },
  modalBtnPrimary: {
    backgroundColor: Colors.accent,
  },
  modalBtnMutedText: {
    color: Colors.textSecondary,
    fontSize: 15,
    fontFamily: 'Inter_600SemiBold',
  },
  modalBtnPrimaryText: {
    color: 'white',
    fontSize: 15,
    fontFamily: 'Inter_700Bold',
  },
});
