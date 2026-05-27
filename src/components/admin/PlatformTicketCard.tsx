import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Colors } from '../../constants/colors';
import { StatusBadge } from './StatusHelpers';
import { formatINR } from '../../utils/adminFormat';
import type { AdminTicket } from '../../types/admin';

type Props = {
  ticket: AdminTicket;
  onPress?: () => void;
};

export const PlatformTicketCard: React.FC<Props> = ({ ticket, onPress }) => {
  const event =
    ticket.publicEvent && typeof ticket.publicEvent === 'object'
      ? ticket.publicEvent
      : null;
  const customer =
    ticket.customer && typeof ticket.customer === 'object' ? ticket.customer : null;

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} disabled={!onPress}>
      <View style={styles.header}>
        <Text style={styles.ref}>{ticket.ticketRef}</Text>
        <StatusBadge status={ticket.status} />
      </View>
      <Text style={styles.title}>{event?.title || 'Event ticket'}</Text>
      <Text style={styles.meta}>
        {customer ? `${customer.firstName} ${customer.lastName}` : 'Customer'} · Qty {ticket.quantity}
      </Text>
      <Text style={styles.amount}>{formatINR(ticket.totalAmount)}</Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  ref: { color: Colors.textMuted, fontSize: 12, fontFamily: 'Inter_500Medium' },
  title: { color: 'white', fontFamily: 'Outfit_600SemiBold', fontSize: 16, marginTop: 8 },
  meta: { color: Colors.textSecondary, fontSize: 12, marginTop: 4 },
  amount: { color: Colors.accent, fontFamily: 'Outfit_700Bold', fontSize: 18, marginTop: 8 },
});
