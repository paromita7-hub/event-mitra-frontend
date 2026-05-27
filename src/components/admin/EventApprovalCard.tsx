import React from 'react';
import { View, Text, TouchableOpacity, Image, StyleSheet } from 'react-native';
import { Colors } from '../../constants/colors';
import { StatusBadge } from './StatusHelpers';
import { formatINR, formatDate } from '../../utils/adminFormat';

type Props = { event: Record<string, unknown>; onPress: () => void };

export const EventApprovalCard: React.FC<Props> = ({ event, onPress }) => {
  const sold = Number(event.ticketsSold || 0);
  const cap = Number(event.totalCapacity || event.capacity || 1);
  const pct = Math.min(100, Math.round((sold / cap) * 100));
  return (
    <TouchableOpacity style={styles.card} onPress={onPress}>
      {!!event.coverImage && <Image source={{ uri: String(event.coverImage) }} style={styles.img} />}
      <View style={styles.body}>
        <Text style={styles.title}>{String(event.title)}</Text>
        <Text style={styles.muted}>{formatDate(String(event.date))} · {String(event.city)}</Text>
        <Text style={styles.muted}>{sold} / {cap} sold</Text>
        <View style={styles.bar}><View style={[styles.fill, { width: `${pct}%` }]} /></View>
        <Text style={styles.rev}>{formatINR(Number(event.totalRevenue || 0))}</Text>
        <StatusBadge status={String(event.status)} size="sm" />
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: { flexDirection: 'row', backgroundColor: Colors.surface, borderRadius: 16, padding: 12, marginBottom: 10, borderWidth: 1, borderColor: Colors.border, gap: 12 },
  img: { width: 72, height: 72, borderRadius: 12 },
  body: { flex: 1, gap: 4 },
  title: { color: 'white', fontFamily: 'Outfit_600SemiBold', fontSize: 15 },
  muted: { color: Colors.textSecondary, fontSize: 12 },
  bar: { height: 4, backgroundColor: Colors.border, borderRadius: 2, marginTop: 4 },
  fill: { height: 4, backgroundColor: Colors.accent, borderRadius: 2 },
  rev: { color: Colors.accent, fontFamily: 'Inter_600SemiBold', fontSize: 13 },
});
