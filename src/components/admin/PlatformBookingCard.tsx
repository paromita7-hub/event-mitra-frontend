import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Colors } from '../../constants/colors';
import { StatusBadge } from './StatusHelpers';
import { formatINR, formatDate } from '../../utils/adminFormat';

type Props = { booking: Record<string, unknown>; onPress: () => void };

const nameOf = (u: unknown) => {
  if (!u || typeof u !== 'object') return '—';
  const o = u as { firstName?: string; lastName?: string; businessName?: string };
  return o.businessName || `${o.firstName || ''} ${o.lastName || ''}`.trim();
};

export const PlatformBookingCard: React.FC<Props> = ({ booking, onPress }) => {
  const pricing = (booking.pricing && typeof booking.pricing === 'object' ? booking.pricing : {}) as Record<string, number>;
  const venue = booking.venue && typeof booking.venue === 'object' ? booking.venue as Record<string, unknown> : {};
  return (
    <TouchableOpacity style={styles.card} onPress={onPress}>
      <View style={styles.body}>
        <Text style={styles.ref}>{String(booking.bookingRef)}</Text>
        <Text style={styles.venue}>{String(venue.name || 'Venue')}</Text>
        <Text style={styles.muted}>by {nameOf(booking.customer)} · via {nameOf(booking.organizer)}</Text>
        <Text style={styles.muted}>{formatDate(String(booking.eventDate))} · {String(booking.guestCount || '—')} guests</Text>
        <Text style={styles.amount}>{formatINR(pricing.totalAmount || 0)}</Text>
        <Text style={styles.comm}>Commission {formatINR(pricing.platformCommission || 0)}</Text>
      </View>
      <StatusBadge status={String(booking.status).replace(/_/g, ' ')} />
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: { flexDirection: 'row', justifyContent: 'space-between', backgroundColor: Colors.surface, borderRadius: 16, padding: 14, marginBottom: 10, borderWidth: 1, borderColor: Colors.border },
  body: { flex: 1 },
  ref: { fontFamily: 'Inter_500Medium', fontSize: 11, color: Colors.textMuted },
  venue: { color: 'white', fontFamily: 'Outfit_600SemiBold', fontSize: 15, marginTop: 4 },
  muted: { color: Colors.textSecondary, fontSize: 12, marginTop: 2 },
  amount: { color: Colors.accent, fontFamily: 'Outfit_700Bold', fontSize: 16, marginTop: 8 },
  comm: { color: Colors.textMuted, fontSize: 11 },
});
