import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Colors } from '../../constants/colors';
import { StatusBadge } from './StatusHelpers';
import { formatRelative } from '../../utils/adminFormat';

type Props = { dispute: Record<string, unknown>; onPress: () => void };

const priorityColor = (p: string) => (p === 'high' ? Colors.error : p === 'medium' ? Colors.warning : Colors.textMuted);
const nameOf = (u: unknown) => {
  if (!u || typeof u !== 'object') return 'User';
  const o = u as { firstName?: string; lastName?: string };
  return `${o.firstName || ''} ${o.lastName || ''}`.trim();
};

export const DisputeCard: React.FC<Props> = ({ dispute, onPress }) => {
  const priority = String(dispute.priority || 'medium');
  return (
    <TouchableOpacity style={[styles.card, { borderLeftColor: priorityColor(priority) }]} onPress={onPress}>
      <Text style={styles.ref}>{String(dispute.disputeRef)}</Text>
      <StatusBadge status={String(dispute.type).replace(/_/g, ' ')} size="sm" />
      <Text style={styles.title} numberOfLines={2}>{String(dispute.title)}</Text>
      <Text style={styles.muted}>Raised by {nameOf(dispute.raisedBy)} ({String(dispute.raisedByRole)}) · {formatRelative(String(dispute.createdAt))}</Text>
      <View style={styles.row}>
        <StatusBadge status={priority} size="sm" />
        <StatusBadge status={String(dispute.status)} size="sm" />
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: { backgroundColor: Colors.surface, borderRadius: 14, padding: 14, marginBottom: 10, borderLeftWidth: 4, borderWidth: 1, borderColor: Colors.border, gap: 6 },
  ref: { fontFamily: 'Inter_500Medium', fontSize: 11, color: Colors.textMuted },
  title: { color: 'white', fontFamily: 'Outfit_600SemiBold', fontSize: 15 },
  muted: { color: Colors.textSecondary, fontSize: 12 },
  row: { flexDirection: 'row', gap: 8, marginTop: 4 },
});
