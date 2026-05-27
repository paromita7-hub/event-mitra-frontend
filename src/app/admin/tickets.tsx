import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, ScrollView, ActivityIndicator } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors } from '../../constants/colors';
import { AdminScreenHeader } from '../../components/admin/AdminScreenHeader';
import * as adminService from '../../services/adminService';
import { formatINR } from '../../utils/adminFormat';
import { PlatformTicketCard } from '../../components/admin/PlatformTicketCard';
import type { AdminTicket } from '../../types/admin';
import { getId } from '../../utils/adminFormat';

export default function AdminTickets() {
  const insets = useSafeAreaInsets();
  const [stats, setStats] = useState<{ totalSold: number; totalRevenue: number; totalCommission: number } | null>(null);
  const [tickets, setTickets] = useState<Record<string, unknown>[]>([]);

  useEffect(() => {
    void Promise.all([adminService.getTicketStats(), adminService.getAllTickets({ limit: 50 })]).then(([s, t]) => {
      setStats(s);
      setTickets(t.tickets);
    });
  }, []);

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <AdminScreenHeader title="Ticket Sales" showBack />
      {stats && (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.pills}>
          <Pill label={`${stats.totalSold} Sold`} />
          <Pill label={formatINR(stats.totalRevenue)} />
          <Pill label={`Comm ${formatINR(stats.totalCommission)}`} />
        </ScrollView>
      )}
      <FlatList
        data={tickets}
        keyExtractor={(t) => getId(t)}
        contentContainerStyle={{ padding: 16 }}
        renderItem={({ item }) => <PlatformTicketCard ticket={item as AdminTicket} />}
        ListEmptyComponent={<ActivityIndicator color={Colors.accent} />}
      />
    </View>
  );
}

const Pill = ({ label }: { label: string }) => <View style={styles.pill}><Text style={styles.pillText}>{label}</Text></View>;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },
  pills: { paddingHorizontal: 16, gap: 8, marginBottom: 8 },
  pill: { backgroundColor: Colors.surface, paddingHorizontal: 14, paddingVertical: 10, borderRadius: 100 },
  pillText: { color: Colors.textSecondary, fontSize: 12 },
  card: { backgroundColor: Colors.surface, borderRadius: 14, padding: 14, marginBottom: 10, gap: 4 },
  ref: { color: Colors.textMuted, fontSize: 11 },
  title: { color: 'white', fontFamily: 'Outfit_600SemiBold' },
  amt: { color: Colors.accent, fontFamily: 'Inter_600SemiBold' },
});
