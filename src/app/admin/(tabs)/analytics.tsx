import React, { useCallback, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, RefreshControl, ActivityIndicator } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Colors } from '../../../constants/colors';
import { AdminScreenHeader } from '../../../components/admin/AdminScreenHeader';
import { AdminStatCard } from '../../../components/admin/AdminStatCard';
import { AdminRevenueChart } from '../../../components/admin/AdminRevenueChart';
import * as adminService from '../../../services/adminService';
import { formatINR, getId } from '../../../utils/adminFormat';

export default function AdminAnalytics() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [period, setPeriod] = useState<'1m' | '3m' | '6m' | '1y'>('6m');
  const [data, setData] = useState<Awaited<ReturnType<typeof adminService.getAnalytics>> | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setData(await adminService.getAnalytics(period));
    } finally {
      setLoading(false);
    }
  }, [period]);

  React.useEffect(() => { void load(); }, [load]);

  const chartData = (data?.revenueByMonth || []).map((m) => ({
    month: m.month,
    grossRevenue: m.gross,
    commission: m.commission,
    payouts: m.payouts,
  }));

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <AdminScreenHeader title="Analytics" borderTitle />
      <View style={styles.periods}>
        {(['1m', '3m', '6m', '1y'] as const).map((p) => (
          <TouchableOpacity key={p} style={[styles.pill, period === p && styles.pillActive]} onPress={() => setPeriod(p)}>
            <Text style={[styles.pillText, period === p && styles.pillTextActive]}>{p.toUpperCase()}</Text>
          </TouchableOpacity>
        ))}
      </View>
      {loading ? <ActivityIndicator color={Colors.accent} style={{ marginTop: 40 }} /> : data && (
        <ScrollView refreshControl={<RefreshControl refreshing={loading} onRefresh={() => void load()} />} contentContainerStyle={{ padding: 16, paddingBottom: 100 }}>
          <View style={styles.statsRow}>
            <AdminStatCard icon="trending-up" value={formatINR(data.summary.grossRevenue, true)} label="Gross Revenue" />
            <AdminStatCard icon="percent" value={formatINR(data.summary.commissionEarned, true)} label="Commission" />
          </View>
          <AdminRevenueChart data={chartData} />
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Commission breakdown</Text>
            <Text style={styles.line}>From bookings: {formatINR(data.commissionBreakdown.fromBookings)}</Text>
            <Text style={styles.line}>From tickets: {formatINR(data.commissionBreakdown.fromTickets)}</Text>
            <Text style={styles.total}>Total: {formatINR(data.commissionBreakdown.total)}</Text>
          </View>
          <Text style={styles.section}>Top Organizers</Text>
          {data.topOrganizers.slice(0, 10).map((row, i) => {
            const op = (row as { organizer?: Record<string, unknown> }).organizer || row;
            const name = String((op as { businessName?: string }).businessName || 'Organizer');
            return (
              <TouchableOpacity key={getId(op)} style={styles.row} onPress={() => router.push(`/admin/organizer/${getId((op as { user?: unknown }).user || op)}` as never)}>
                <Text style={styles.rank}>{i < 3 ? ['🥇', '🥈', '🥉'][i] : `${i + 1}.`}</Text>
                <Text style={styles.rowName}>{name}</Text>
                <Text style={styles.rowVal}>{formatINR(Number((row as { gross?: number }).gross || 0), true)}</Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },
  periods: { flexDirection: 'row', paddingHorizontal: 16, gap: 8, marginBottom: 8 },
  pill: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 100, backgroundColor: Colors.surface },
  pillActive: { backgroundColor: Colors.accent },
  pillText: { color: Colors.textSecondary, fontFamily: 'Inter_500Medium', fontSize: 12 },
  pillTextActive: { color: 'white' },
  statsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  card: { backgroundColor: Colors.surface, borderRadius: 16, padding: 16, marginTop: 16, borderLeftWidth: 4, borderLeftColor: Colors.accent },
  cardTitle: { color: 'white', fontFamily: 'Outfit_600SemiBold', marginBottom: 8 },
  line: { color: Colors.textSecondary, fontSize: 13, marginTop: 4 },
  total: { color: Colors.accent, fontFamily: 'Outfit_700Bold', fontSize: 16, marginTop: 8 },
  section: { color: 'white', fontFamily: 'Outfit_700Bold', fontSize: 18, marginTop: 24, marginBottom: 12 },
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: Colors.border },
  rank: { width: 28 },
  rowName: { flex: 1, color: 'white', fontFamily: 'Inter_500Medium' },
  rowVal: { color: Colors.accent, fontFamily: 'Inter_600SemiBold' },
});
