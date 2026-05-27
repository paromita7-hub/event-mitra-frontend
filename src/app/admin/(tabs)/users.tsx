import React, { useCallback, useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, FlatList, RefreshControl, ActivityIndicator } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import { Colors } from '../../../constants/colors';
import { AdminScreenHeader } from '../../../components/admin/AdminScreenHeader';
import { AdminUserCard } from '../../../components/admin/AdminUserCard';
import { AdminOrganizerCard } from '../../../components/admin/AdminOrganizerCard';
import { KYCReviewCard } from '../../../components/admin/KYCReviewCard';
import * as adminService from '../../../services/adminService';
import { getId } from '../../../utils/adminFormat';
import { EmptyState } from '../../../components/EmptyState';

type Tab = 'customers' | 'organizers' | 'kyc';

export default function AdminUsers() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [tab, setTab] = useState<Tab>('customers');
  const [search, setSearch] = useState('');
  const [users, setUsers] = useState<Record<string, unknown>[]>([]);
  const [kyc, setKyc] = useState<Record<string, unknown>[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      if (tab === 'kyc') {
        const profiles = await adminService.getKYCPending();
        setKyc(profiles);
      } else {
        const res = await adminService.getAllUsers({ role: tab === 'customers' ? 'customer' : 'organizer', search: search || undefined, limit: 50 });
        setUsers(res.users);
      }
    } finally {
      setLoading(false);
    }
  }, [tab, search]);

  React.useEffect(() => {
    const t = setTimeout(() => void load(), 300);
    return () => clearTimeout(t);
  }, [load]);

  const renderItem = ({ item }: { item: Record<string, unknown> }) => {
    if (tab === 'kyc') {
      return <KYCReviewCard profile={item} onReview={() => router.push(`/admin/kyc/${getId(item)}` as never)} />;
    }
    if (tab === 'organizers') {
      return <AdminOrganizerCard user={item} profile={(item.organizerProfile as Record<string, unknown>) || null} onPress={() => router.push(`/admin/organizer/${getId(item)}` as never)} />;
    }
    return <AdminUserCard user={item as never} onPress={() => router.push(`/admin/user/${getId(item)}` as never)} />;
  };

  const data = tab === 'kyc' ? kyc : users;

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <AdminScreenHeader title="Users" borderTitle />
      <View style={styles.searchWrap}>
        <Feather name="search" size={18} color={Colors.textMuted} />
        <TextInput style={styles.search} placeholder="Search users..." placeholderTextColor={Colors.textMuted} value={search} onChangeText={setSearch} />
      </View>
      <View style={styles.tabs}>
        {(['customers', 'organizers', 'kyc'] as Tab[]).map((t) => (
          <TouchableOpacity key={t} style={[styles.tab, tab === t && styles.tabActive]} onPress={() => setTab(t)}>
            <Text style={[styles.tabText, tab === t && styles.tabTextActive]}>{t === 'kyc' ? 'Pending KYC' : t.charAt(0).toUpperCase() + t.slice(1)}</Text>
          </TouchableOpacity>
        ))}
      </View>
      {loading ? <ActivityIndicator color={Colors.accent} style={{ marginTop: 24 }} /> : (
        <FlatList
          data={data}
          keyExtractor={(item) => getId(item)}
          renderItem={renderItem}
          contentContainerStyle={{ padding: 16, paddingBottom: 100 }}
          refreshControl={<RefreshControl refreshing={loading} onRefresh={() => void load()} tintColor={Colors.accent} />}
          ListEmptyComponent={<EmptyState title="No users found" message="Try a different search or filter." />}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },
  searchWrap: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.surface, marginHorizontal: 16, borderRadius: 12, paddingHorizontal: 12, gap: 8, marginBottom: 12 },
  search: { flex: 1, color: 'white', fontFamily: 'Inter_400Regular', paddingVertical: 12 },
  tabs: { flexDirection: 'row', paddingHorizontal: 16, gap: 8, marginBottom: 8 },
  tab: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 100, backgroundColor: Colors.surface },
  tabActive: { backgroundColor: 'rgba(230,81,0,0.2)', borderWidth: 1, borderColor: Colors.accent },
  tabText: { color: Colors.textSecondary, fontSize: 12, fontFamily: 'Inter_500Medium', textTransform: 'capitalize' },
  tabTextActive: { color: Colors.accent },
});
