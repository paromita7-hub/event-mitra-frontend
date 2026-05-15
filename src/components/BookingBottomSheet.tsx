import React, { useMemo, useState } from 'react';
import {
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { Colors } from '../constants/colors';
import type { CustomerVenue } from '../types/customer';
import { formatCurrency, formatDate, getFriendlyErrorMessage } from '../utils/format';
import { AuthButton } from './auth/AuthButton';
import { bookingService } from '../services/bookingService';

type BookingBottomSheetProps = {
  visible: boolean;
  venue: CustomerVenue;
  onClose: () => void;
  onSuccess: () => void;
  showToast: (message: string, variant?: 'success' | 'error' | 'info') => void;
};

const nextThirtyDays = Array.from({ length: 30 }).map((_, index) => {
  const date = new Date();
  date.setDate(date.getDate() + index);
  return date.toISOString();
});

export const BookingBottomSheet: React.FC<BookingBottomSheetProps> = ({
  visible,
  venue,
  onClose,
  onSuccess,
  showToast,
}) => {
  const [selectedEventType, setSelectedEventType] = useState(venue.eventTypes[0] || '');
  const [selectedDate, setSelectedDate] = useState('');
  const [guestCount, setGuestCount] = useState(Math.min(venue.capacity, 50));
  const [specialRequests, setSpecialRequests] = useState('');
  const [advanceAmount, setAdvanceAmount] = useState(String(Math.round(venue.pricePerEvent * 0.3)));
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const platformFee = Math.round(venue.pricePerEvent * 0.12);
  const parsedAdvance = Number(advanceAmount || 0);

  const availabilityMap = useMemo(() => {
    const blocked = new Set(venue.availability?.blockedDates || []);
    const booked = new Set(venue.availability?.bookedDates || []);
    return { blocked, booked };
  }, [venue.availability?.blockedDates, venue.availability?.bookedDates]);

  const handleConfirm = async () => {
    if (!selectedEventType) {
      setError('Choose an event type.');
      return;
    }
    if (!selectedDate) {
      setError('Select an event date.');
      return;
    }
    if (guestCount <= 0) {
      setError('Guest count must be greater than zero.');
      return;
    }

    try {
      setIsSaving(true);
      setError(null);
      await bookingService.createBooking({
        venueId: venue.id,
        eventType: selectedEventType,
        eventDate: selectedDate,
        guestCount,
        specialRequests,
        advanceAmount: parsedAdvance,
      });
      onClose();
      showToast('Booking request sent!', 'success');
      onSuccess();
    } catch (bookingError) {
      setError(getFriendlyErrorMessage(bookingError, 'Unable to create booking right now.'));
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <TouchableOpacity style={StyleSheet.absoluteFill} activeOpacity={1} onPress={onClose} />
        <View style={styles.sheet}>
          <View style={styles.handle} />
          <Text style={styles.title}>Check Availability</Text>

          <ScrollView showsVerticalScrollIndicator={false}>
            <Text style={styles.sectionTitle}>Event Type</Text>
            <View style={styles.pillWrap}>
              {venue.eventTypes.map((eventType) => (
                <TouchableOpacity
                  key={eventType}
                  style={[styles.pill, selectedEventType === eventType && styles.activePill]}
                  onPress={() => setSelectedEventType(eventType)}>
                  <Text style={[styles.pillText, selectedEventType === eventType && styles.activePillText]}>
                    {eventType}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.sectionTitle}>Select Date</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.dateRow}>
              {nextThirtyDays.map((date) => {
                const isBlocked = availabilityMap.blocked.has(date);
                const isBooked = availabilityMap.booked.has(date);
                const isSelected = selectedDate === date;

                return (
                  <TouchableOpacity
                    key={date}
                    disabled={isBlocked}
                    style={[
                      styles.dateChip,
                      isBlocked && styles.blockedDate,
                      isBooked && styles.bookedDate,
                      isSelected && styles.selectedDate,
                    ]}
                    onPress={() => setSelectedDate(date)}>
                    <Text style={styles.dateText}>{formatDate(date).split(',')[1]?.trim() || formatDate(date)}</Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            <Text style={styles.sectionTitle}>Guest Count</Text>
            <View style={styles.stepperRow}>
              <TouchableOpacity style={styles.stepperBtn} onPress={() => setGuestCount((count) => Math.max(1, count - 1))}>
                <Feather name="minus" size={18} color={Colors.accent} />
              </TouchableOpacity>
              <Text style={styles.stepperValue}>{guestCount}</Text>
              <TouchableOpacity
                style={styles.stepperBtn}
                onPress={() => setGuestCount((count) => Math.min(venue.capacity, count + 1))}>
                <Feather name="plus" size={18} color={Colors.accent} />
              </TouchableOpacity>
            </View>

            <Text style={styles.sectionTitle}>Special Requests</Text>
            <TextInput
              value={specialRequests}
              onChangeText={setSpecialRequests}
              placeholder="Anything the organizer should know?"
              placeholderTextColor={Colors.textMuted}
              multiline
              style={styles.textArea}
            />

            <Text style={styles.sectionTitle}>Advance Amount</Text>
            <TextInput
              value={advanceAmount}
              onChangeText={setAdvanceAmount}
              keyboardType="number-pad"
              placeholderTextColor={Colors.textMuted}
              style={styles.input}
            />

            <View style={styles.summaryCard}>
              <Text style={styles.summaryRow}>Venue charge: {formatCurrency(venue.pricePerEvent)}</Text>
              <Text style={styles.summaryRow}>Secure booking fee: {formatCurrency(platformFee)}</Text>
              <Text style={styles.summaryRow}>Advance to pay now: {formatCurrency(parsedAdvance)}</Text>
              <Text style={styles.summaryRow}>Balance due on event: {formatCurrency(Math.max(venue.pricePerEvent - parsedAdvance, 0))}</Text>
            </View>

            {error ? <Text style={styles.errorText}>{error}</Text> : null}
          </ScrollView>

          <AuthButton label="Confirm Booking Request" onPress={() => void handleConfirm()} loading={isSaving} />
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.45)',
  },
  sheet: {
    backgroundColor: Colors.surface,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 20,
    paddingTop: 14,
    paddingBottom: 20,
    maxHeight: '82%',
  },
  handle: {
    width: 48,
    height: 5,
    borderRadius: 10,
    backgroundColor: Colors.border,
    alignSelf: 'center',
    marginBottom: 18,
  },
  title: {
    color: Colors.textPrimary,
    fontFamily: 'Outfit_700Bold',
    fontSize: 24,
    marginBottom: 16,
  },
  sectionTitle: {
    color: Colors.textPrimary,
    fontFamily: 'Inter_600SemiBold',
    fontSize: 14,
    marginBottom: 10,
    marginTop: 12,
  },
  pillWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  pill: {
    borderRadius: 999,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: 14,
    paddingVertical: 10,
    backgroundColor: Colors.surfaceHigh,
  },
  activePill: {
    backgroundColor: Colors.accent,
    borderColor: Colors.accent,
  },
  pillText: {
    color: Colors.textPrimary,
    fontFamily: 'Inter_500Medium',
    fontSize: 13,
  },
  activePillText: {
    color: Colors.bg,
  },
  dateRow: {
    paddingBottom: 4,
  },
  dateChip: {
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderRadius: 16,
    marginRight: 10,
    backgroundColor: Colors.surfaceHigh,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  blockedDate: {
    backgroundColor: 'rgba(255,59,48,0.15)',
    borderColor: Colors.error,
  },
  bookedDate: {
    backgroundColor: 'rgba(255,159,10,0.15)',
    borderColor: Colors.warning,
  },
  selectedDate: {
    backgroundColor: Colors.accent,
    borderColor: Colors.accent,
  },
  dateText: {
    color: Colors.textPrimary,
    fontFamily: 'Inter_500Medium',
    fontSize: 12,
  },
  stepperRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 18,
    marginBottom: 6,
  },
  stepperBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.surfaceHigh,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  stepperValue: {
    color: Colors.textPrimary,
    fontFamily: 'Outfit_700Bold',
    fontSize: 22,
    minWidth: 40,
    textAlign: 'center',
  },
  textArea: {
    minHeight: 88,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.surfaceHigh,
    color: Colors.textPrimary,
    padding: 14,
    textAlignVertical: 'top',
    fontFamily: 'Inter_400Regular',
  },
  input: {
    height: 52,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.surfaceHigh,
    color: Colors.textPrimary,
    paddingHorizontal: 14,
    fontFamily: 'Inter_400Regular',
  },
  summaryCard: {
    marginVertical: 16,
    backgroundColor: 'rgba(255,255,255,0.03)',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: 14,
    gap: 8,
  },
  summaryRow: {
    color: Colors.textSecondary,
    fontFamily: 'Inter_500Medium',
    fontSize: 13,
  },
  errorText: {
    color: Colors.error,
    fontFamily: 'Inter_500Medium',
    fontSize: 13,
    marginBottom: 12,
  },
});
