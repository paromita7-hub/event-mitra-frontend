import React, { useCallback, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, RefreshControl, ActivityIndicator } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useFocusEffect } from '@react-navigation/native';
import { Feather } from '@expo/vector-icons';
import { Colors } from '../../../constants/colors';
import { Logo } from '../../../components/Logo';
import { SectionHeader } from '../../../components/SectionHeader';
import { AdminStatCard } from '../../../components/admin/AdminStatCard';
import { AdminRevenueChart } from '../../../components/admin/AdminRevenueChart';
import { VenueApprovalCard } from '../../../components/admin/VenueApprovalCard';
import { KYCReviewCard } from '../../../components/admin/KYCReviewCard';
import { DisputeCard } from '../../../components/admin/DisputeCard';
import { AdminOrganizerCard } from '../../../components/admin/AdminOrganizerCard';
import { AuditLogItem } from '../../../components/admin/AuditLogItem';
import * as adminService from '../../../services/adminService';
import { formatINR } from '../../../utils/adminFormat';
import { useToast } from '../../../contexts/ToastContext';
import { getId } from '../../../utils/adminFormat';

export default function AdminDashboard() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { showToast } = useToast();
  const [data, setData] = useState<Awaited<ReturnType<typeof adminService.getDashboard>> | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      const dash = await adminService.getDashboard();
      setData(dash);
    } catch (e) {
      showToast(e instanceof Error ? e.message : 'Failed to load dashboard', 'error');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [showToast]);

  useFocusEffect(useCallback(() => { setLoading(true); void load(); }, [load]));

  const stats = data?.stats;
  const pending = (stats?.pendingVenueApprovals || 0) + (stats?.pendingKYCApprovals || 0) + (stats?.openDisputes || 0);

  const handleApproveVenue = async (id: string) => {
    try {
      await adminService.approveVenue(id);
      showToast('Venue approved', 'success');
      void load();
    } catch (e) {
      showToast(e instanceof Error ? e.message : 'Failed', 'error');
    }
  };

  const handleRejectVenue = async (id: string, reason: string) => {
    try {
      await adminService.rejectVenue(id, reason);
      showToast('Venue rejected', 'success');
      void load();
    } catch (e) {
      showToast(e instanceof Error ? e.message : 'Failed', 'error');
    }
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Logo size="sm" />
        <Text style={styles.headerTitle}>Admin Dashboard</Text>
        <View style={styles.avatar}><Text style={styles.avatarText}>EA</Text></View>
      </View>
      {loading && !data ? (
        <ActivityIndicator color={Colors.accent} style={{ marginTop: 40 }} />
      ) : (
        <ScrollView refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); void load(); }} tintColor={Colors.accent} />} contentContainerStyle={{ paddingBottom: 100 }}>
          {pending > 0 && stats && (
            <View style={styles.alert}>
              {stats.pendingVenueApprovals > 0 && (
                <TouchableOpacity style={styles.alertRow} onPress={() => router.push('/admin/(tabs)/listings' as never)}>
                  <Text style={styles.alertText}>⚠ {stats.pendingVenueApprovals} venues awaiting approval</Text>
                  <Feather name="chevron-right" size={18} color={Colors.warning} />
                </TouchableOpacity>
              )}
              {stats.pendingKYCApprovals > 0 && (
                <TouchableOpacity style={styles.alertRow} onPress={() => router.push('/admin/(tabs)/users' as never)}>
                  <Text style={styles.alertText}>⚠ {stats.pendingKYCApprovals} KYC reviews pending</Text>
                  <Feather name="chevron-right" size={18} color={Colors.warning} />
                </TouchableOpacity>
              )}
              {stats.openDisputes > 0 && (
                <TouchableOpacity style={styles.alertRow} onPress={() => router.push('/admin/disputes' as never)}>
                  <Text style={styles.alertText}>⚠ {stats.openDisputes} open disputes</Text>
                  <Feather name="chevron-right" size={18} color={Colors.warning} />
                </TouchableOpacity>
              )}
            </View>
          )}
          {stats && (
            <View style={styles.statsGrid}>
              <AdminStatCard icon="dollar-sign" value={formatINR(stats.totalGrossRevenue, true)} label="Total Revenue" trend="↑" trendUp onPress={() => router.push('/admin/(tabs)/analytics' as never)} />
              <AdminStatCard icon="percent" value={formatINR(stats.totalCommissionEarned, true)} label="Commission Earned" trend="↑" trendUp />
              <AdminStatCard icon="users" value={String(stats.totalUsers)} label="Total Users" onPress={() => router.push('/admin/(tabs)/users' as never)} />
              <AdminStatCard icon="clipboard" value={String(stats.totalBookings)} label="Total Bookings" onPress={() => router.push('/admin/bookings' as never)} />
            </View>
          )}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.pills}>
            <Pill label={`${stats?.totalVenues || 0} Venues`} onPress={() => router.push('/admin/(tabs)/listings' as never)} />
            <Pill label={`${stats?.totalPublicEvents || 0} Events`} onPress={() => router.push('/admin/events' as never)} />
            <Pill label={`${stats?.totalTicketsSold || 0} Tickets`} onPress={() => router.push('/admin/tickets' as never)} />
            <Pill label={`${stats?.openDisputes || 0} Disputes`} onPress={() => router.push('/admin/disputes' as never)} />
          </ScrollView>
          {data?.revenueChart && (
            <View style={styles.section}>
              <SectionHeader title="Revenue (6 months)" />
              <AdminRevenueChart data={data.revenueChart} />
            </View>
          )}
          <View style={styles.section}>
            <SectionHeader title="Pending Approvals" onSeeAll={() => router.push('/admin/(tabs)/listings' as never)} />
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {(data?.pendingApprovals?.venues || []).map((v) => (
                <VenueApprovalCard key={getId(v)} venue={v} compact onApprove={handleApproveVenue} onReject={handleRejectVenue} onPress={() => router.push(`/admin/venue/${getId(v)}` as never)} />
              ))}
            </ScrollView>
          </View>
          <View style={styles.section}>
            <SectionHeader title="Pending KYC" onSeeAll={() => router.push('/admin/(tabs)/users' as never)} />
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {(data?.pendingApprovals?.kyc || []).map((p) => (
                <KYCReviewCard key={getId(p)} profile={p} compact onReview={() => router.push(`/admin/kyc/${getId(p)}` as never)} />
              ))}
            </ScrollView>
          </View>
          <View style={styles.sectionPad}>
            <SectionHeader title="Open Disputes" onSeeAll={() => router.push('/admin/disputes' as never)} />
            {(data?.openDisputes || []).slice(0, 3).map((d) => (
              <DisputeCard key={getId(d)} dispute={d} onPress={() => router.push(`/admin/dispute/${getId(d)}` as never)} />
            ))}
          </View>
          <View style={styles.section}>
            <SectionHeader title="Top Organizers" />
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {(data?.topOrganizers || []).map((op) => {
                const user = (op as { user?: Record<string, unknown> }).user || {};
                return <AdminOrganizerCard key={getId(op)} user={user} profile={op as Record<string, unknown>} onPress={() => router.push(`/admin/organizer/${getId(user)}` as never)} />;
              })}
            </ScrollView>
          </View>
          <View style={styles.sectionPad}>
            <SectionHeader title="Recent Activity" />
            {(data?.recentActivity || []).slice(0, 5).map((log) => (
              <AuditLogItem key={getId(log)} log={log} />
            ))}
            <TouchableOpacity onPress={() => router.push('/admin/audit-log' as never)}>
              <Text style={styles.link}>View full audit log</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      )}
    </View>
  );
}

const Pill = ({ label, onPress }: { label: string; onPress: () => void }) => (
  <TouchableOpacity style={styles.pill} onPress={onPress}>
    <Text style={styles.pillText}>{label}</Text>
    <Feather name="chevron-right" size={14} color={Colors.textSecondary} />
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingBottom: 8 },
  headerTitle: { color: Colors.textSecondary, fontFamily: 'Outfit_600SemiBold', fontSize: 16 },
  avatar: { width: 36, height: 36, borderRadius: 18, backgroundColor: Colors.adminBadge, alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: 'white', fontFamily: 'Inter_700Bold', fontSize: 12 },
  alert: { margin: 16, backgroundColor: Colors.surface, borderRadius: 16, borderLeftWidth: 4, borderLeftColor: Colors.warning, overflow: 'hidden' },
  alertRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 14, borderBottomWidth: 1, borderBottomColor: Colors.border },
  alertText: { color: 'white', fontFamily: 'Inter_500Medium', fontSize: 13, flex: 1 },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 12, gap: 8 },
  pills: { paddingHorizontal: 16, gap: 8, marginVertical: 12 },
  pill: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.surface, paddingHorizontal: 14, paddingVertical: 10, borderRadius: 100, gap: 6, marginRight: 8 },
  pillText: { color: Colors.textSecondary, fontSize: 12, fontFamily: 'Inter_500Medium' },
  section: { marginTop: 16, paddingLeft: 16 },
  sectionPad: { marginTop: 16, paddingHorizontal: 16 },
  link: { color: Colors.accent, fontFamily: 'Inter_500Medium', fontSize: 13, marginTop: 8 },
});
