import React, { useCallback, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors } from '../../../constants/colors';
import { AdminScreenHeader } from '../../../components/admin/AdminScreenHeader';
import { formatINR, getInitials } from '../../../utils/adminFormat';
import * as adminService from '../../../services/adminService';

export default function AdminOrganizerDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [data, setData] = useState<Awaited<ReturnType<typeof adminService.getUserById>> | null>(null);

  const load = useCallback(async () => {
    if (!id) return;
    setData(await adminService.getUserById(id));
  }, [id]);

  React.useEffect(() => { void load(); }, [load]);

  const user = data?.user as Record<string, unknown> | undefined;
  const profile = data?.organizerProfile as Record<string, unknown> | undefined;
  if (!user) return <SafeAreaView style={styles.container}><ActivityIndicator color={Colors.accent} /></SafeAreaView>;

  return (
    <SafeAreaView style={styles.container}>
      <AdminScreenHeader title="Organizer Profile" showBack />
      <ScrollView contentContainerStyle={{ padding: 16 }}>
        <View style={styles.card}>
          <Text style={styles.name}>{String(profile?.businessName || `${user.firstName} ${user.lastName}`)}</Text>
          <Text style={styles.muted}>{String(user.email)}</Text>
          <Text style={styles.muted}>{String(profile?.city || user.city || '')}</Text>
          {profile?.isKYCApproved ? <Text style={styles.verified}>Verified ✓</Text> : <Text style={styles.pending}>KYC Pending</Text>}
        </View>
        <View style={styles.stats}>
          <Text style={styles.stat}>{formatINR(Number(profile?.totalRevenue || 0))} revenue</Text>
          <Text style={styles.stat}>{String(profile?.totalBookings || 0)} bookings</Text>
        </View>
        {data?.effectiveCommissionRate != null && (
          <Text style={styles.commission}>
            Commission: {data.effectiveCommissionRate}%
            {data.commissionSource === 'custom' ? ' (custom)' : ' (platform default)'}
          </Text>
        )}
        {(data?.recentVenues || []).length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Venues</Text>
            {(data?.recentVenues || []).map((v) => (
              <TouchableOpacity key={String((v as { _id: string })._id)} onPress={() => router.push(`/admin/venue/${(v as { _id: string })._id}` as never)}>
                <Text style={styles.linkItem}>{String((v as { name: string }).name)}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}
        <TouchableOpacity style={styles.btn} onPress={() => router.push(`/admin/kyc/${profile?._id || id}` as never)}><Text style={styles.btnText}>Review KYC Documents</Text></TouchableOpacity>
        <TouchableOpacity onPress={() => router.push(`/admin/payouts?organizerId=${id}` as never)}><Text style={styles.link}>View payouts →</Text></TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },
  card: { backgroundColor: Colors.surface, borderRadius: 16, padding: 16 },
  name: { color: 'white', fontFamily: 'Outfit_700Bold', fontSize: 22 },
  muted: { color: Colors.textSecondary, marginTop: 4 },
  verified: { color: Colors.adminBadge, marginTop: 8, fontFamily: 'Inter_600SemiBold' },
  pending: { color: Colors.warning, marginTop: 8 },
  stats: { flexDirection: 'row', gap: 16, marginTop: 16 },
  stat: { color: Colors.accent, fontFamily: 'Inter_600SemiBold' },
  btn: { marginTop: 24, backgroundColor: Colors.accent, padding: 14, borderRadius: 12, alignItems: 'center' },
  btnText: { color: 'white', fontFamily: 'Inter_600SemiBold' },
  link: { color: Colors.accent, marginTop: 16 },
  commission: { color: Colors.textSecondary, marginTop: 12, fontSize: 13 },
  section: { marginTop: 20 },
  sectionTitle: { color: 'white', fontFamily: 'Outfit_600SemiBold', marginBottom: 8 },
  linkItem: { color: Colors.accent, paddingVertical: 6 },
});
