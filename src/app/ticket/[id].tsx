import React, { useCallback, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';

import { Colors } from '../../constants/colors';
import { ticketService } from '../../services/ticketService';
import type { CustomerTicket } from '../../types/customer';
import { AuthButton } from '../../components/auth/AuthButton';
import { DetailSkeleton } from '../../components/SkeletonLoader';
import { formatCurrency, formatDate } from '../../utils/format';
import { useToast } from '../../contexts/ToastContext';

export default function TicketDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const { showToast } = useToast();
  const [ticket, setTicket] = useState<CustomerTicket | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadTicket = useCallback(async () => {
    if (!id) return;
    try {
      setError(null);
      const data = await ticketService.getTicketById(id);
      setTicket(data);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'Unable to load ticket.');
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useFocusEffect(
    useCallback(() => {
      setIsLoading(true);
      void loadTicket();
    }, [loadTicket]),
  );

  if (isLoading) {
    return (
      <View style={styles.container}>
        <DetailSkeleton />
      </View>
    );
  }

  if (!ticket || error) {
    return (
      <View style={styles.container}>
        <View style={styles.centerState}>
          <Feather name="alert-circle" size={48} color={Colors.error} />
          <Text style={styles.centerText}>{error || 'Ticket not found.'}</Text>
          <AuthButton label="Try Again" onPress={() => void loadTicket()} variant="secondary" />
        </View>
      </View>
    );
  }

  const hoursLeft = ticket.rawEventDate ? (new Date(ticket.rawEventDate).getTime() - Date.now()) / (1000 * 60 * 60) : 0;
  const canCancel = ticket.status === 'active' && hoursLeft > 48;

  return (
    <ScrollView style={[styles.container, { paddingTop: insets.top + 10 }]} contentContainerStyle={{ paddingBottom: 40 }}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Feather name="chevron-left" size={24} color="white" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Ticket Details</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.eventTitle}>{ticket.eventTitle}</Text>
        <Text style={styles.meta}>{formatDate(ticket.rawEventDate)} · {ticket.eventTime}</Text>
        <Text style={styles.meta}>{ticket.eventVenue}{ticket.eventCity ? `, ${ticket.eventCity}` : ''}</Text>
      </View>

      <View style={styles.qrCard}>
        <View style={styles.qrBox}>
          <Text style={styles.qrText}>{ticket.qrCode}</Text>
        </View>
        <Text style={styles.showNote}>Show this at entry</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.label}>Ticket Info</Text>
        <Text style={styles.meta}>Type: {ticket.type}</Text>
        <Text style={styles.meta}>Quantity: {ticket.quantity}</Text>
        <Text style={styles.meta}>Total: {formatCurrency(ticket.totalAmount || (ticket.ticketPrice || 0) * ticket.quantity)}</Text>
        <Text style={styles.meta}>Status: {ticket.status}</Text>
      </View>

      <View style={{ paddingHorizontal: 16, gap: 12 }}>
        <AuthButton label="Add to Wallet" variant="secondary" onPress={() => showToast('Coming soon', 'info')} />
        {canCancel ? (
          <AuthButton
            label="Cancel Ticket"
            variant="secondary"
            onPress={() =>
              Alert.alert('Cancel Ticket?', 'Refund will follow the event policy.', [
                { text: 'Keep Ticket', style: 'cancel' },
                {
                  text: 'Cancel Ticket',
                  style: 'destructive',
                  onPress: async () => {
                    await ticketService.cancelTicket(ticket.id);
                    showToast('Ticket cancelled', 'success');
                    router.replace('/(tabs)/tickets' as any);
                  },
                },
              ])
            }
          />
        ) : null}
        {ticket.status !== 'active' ? (
          <AuthButton
            label="Write a Review"
            onPress={() => router.push(`/event/${ticket.eventId}/reviews?ticketId=${ticket.id}&write=true` as any)}
          />
        ) : null}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, marginBottom: 16 },
  backBtn: { width: 42, height: 42, borderRadius: 21, justifyContent: 'center', alignItems: 'center', backgroundColor: Colors.surface, marginRight: 12 },
  headerTitle: { color: Colors.textPrimary, fontFamily: 'Outfit_700Bold', fontSize: 26 },
  card: { marginHorizontal: 16, marginBottom: 14, backgroundColor: Colors.surface, borderRadius: 18, borderWidth: 1, borderColor: Colors.border, padding: 16 },
  eventTitle: { color: Colors.textPrimary, fontFamily: 'Outfit_700Bold', fontSize: 22, marginBottom: 8 },
  label: { color: Colors.textSecondary, fontFamily: 'Inter_600SemiBold', fontSize: 13, marginBottom: 8, textTransform: 'uppercase' },
  meta: { color: Colors.textSecondary, fontFamily: 'Inter_400Regular', fontSize: 14, lineHeight: 20, marginBottom: 4 },
  qrCard: { marginHorizontal: 16, marginBottom: 14, alignItems: 'center', backgroundColor: Colors.surface, borderRadius: 18, borderWidth: 1, borderColor: Colors.border, padding: 16 },
  qrBox: { width: 120, height: 120, backgroundColor: '#fff', borderRadius: 16, borderWidth: 2, borderColor: '#000', alignItems: 'center', justifyContent: 'center', padding: 10 },
  qrText: { color: '#000', fontFamily: 'Inter_700Bold', fontSize: 16, textAlign: 'center' },
  showNote: { color: Colors.textSecondary, fontFamily: 'Inter_400Regular', fontSize: 13, marginTop: 10 },
  centerState: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24, gap: 12 },
  centerText: { color: Colors.textSecondary, fontFamily: 'Inter_500Medium', fontSize: 14, textAlign: 'center' },
});
