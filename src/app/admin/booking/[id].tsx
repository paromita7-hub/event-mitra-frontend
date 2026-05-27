import React, { useCallback, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator, TouchableOpacity } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors } from '../../../constants/colors';
import { AdminScreenHeader } from '../../../components/admin/AdminScreenHeader';
import { StatusBadge } from '../../../components/admin/StatusHelpers';
import { RejectReasonSheet } from '../../../components/admin/RejectReasonSheet';
import * as adminService from '../../../services/adminService';
import { formatINR, formatDate } from '../../../utils/adminFormat';
import { useToast } from '../../../contexts/ToastContext';
import type { AdminBooking } from '../../../types/admin';

export default function AdminBookingDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { showToast } = useToast();
  const [booking, setBooking] = useState<AdminBooking | null>(null);
  const [cancelOpen, setCancelOpen] = useState(false);

  const load = useCallback(async () => {
    if (!id) return;
    const d = await adminService.getBookingById(id);
    setBooking(d.booking as AdminBooking);
  }, [id]);

  React.useEffect(() => { void load(); }, [load]);

  if (!booking) {
    return (
      <SafeAreaView style={styles.container}>
        <ActivityIndicator color={Colors.accent} />
      </SafeAreaView>
    );
  }

  const pricing = booking.pricing || {};
  const canForceCancel = booking.status !== 'cancelled' && booking.status !== 'completed';

  return (
    <SafeAreaView style={styles.container}>
      <AdminScreenHeader title={booking.bookingRef} showBack />
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
        <StatusBadge status={String(booking.status).replace(/_/g, ' ')} />
        <Text style={styles.line}>Event date: {formatDate(String(booking.eventDate))}</Text>
        <Text style={styles.line}>Guests: {String(booking.guestCount)}</Text>
        <Text style={styles.amount}>{formatINR(pricing.totalAmount || 0)}</Text>
        <Text style={styles.muted}>Commission {formatINR(pricing.platformCommission || 0)}</Text>

        {Array.isArray(booking.timeline) &&
          booking.timeline.map((t, i) => (
            <View key={i} style={styles.timeline}>
              <Text style={styles.timelineEvent}>{t.event}</Text>
              <Text style={styles.timelineTime}>{formatDate(String(t.timestamp))}</Text>
            </View>
          ))}

        {canForceCancel && (
          <TouchableOpacity style={styles.dangerBtn} onPress={() => setCancelOpen(true)}>
            <Text style={styles.dangerText}>Force Cancel Booking</Text>
          </TouchableOpacity>
        )}
      </ScrollView>

      <RejectReasonSheet
        visible={cancelOpen}
        title="Force cancel booking"
        onClose={() => setCancelOpen(false)}
        onConfirm={async (reason) => {
          await adminService.forceCancelBooking(String(id), reason, 0);
          showToast('Booking cancelled', 'success');
          void load();
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },
  line: { color: Colors.textSecondary, marginTop: 12 },
  amount: { color: Colors.accent, fontFamily: 'Outfit_700Bold', fontSize: 24, marginTop: 16 },
  muted: { color: Colors.textMuted, marginTop: 4 },
  timeline: { marginTop: 12, padding: 12, backgroundColor: Colors.surface, borderRadius: 10 },
  timelineEvent: { color: 'white', fontFamily: 'Inter_500Medium' },
  timelineTime: { color: Colors.textMuted, fontSize: 11, marginTop: 4 },
  dangerBtn: { marginTop: 24, padding: 14, borderRadius: 12, borderWidth: 1, borderColor: Colors.error, alignItems: 'center' },
  dangerText: { color: Colors.error, fontFamily: 'Inter_600SemiBold' },
});
