import React, { useCallback, useState } from 'react';
import { View, StyleSheet, TextInput, TouchableOpacity, Text, FlatList, RefreshControl, ActivityIndicator } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import { Colors } from '../../../constants/colors';
import { AdminScreenHeader } from '../../../components/admin/AdminScreenHeader';
import { VenueApprovalCard } from '../../../components/admin/VenueApprovalCard';
import { EventApprovalCard } from '../../../components/admin/EventApprovalCard';
import * as adminService from '../../../services/adminService';
import { getId } from '../../../utils/adminFormat';
import { useToast } from '../../../contexts/ToastContext';
import { EmptyState } from '../../../components/EmptyState';

export default function AdminListings() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { showToast } = useToast();
  const [tab, setTab] = useState<'venues' | 'events'>('venues');
  const [venues, setVenues] = useState<Record<string, unknown>[]>([]);
  const [events, setEvents] = useState<Record<string, unknown>[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      if (tab === 'venues') {
        const res = await adminService.getAllVenues({ search: search || undefined, limit: 50 });
        setVenues(res.venues);
      } else {
        const res = await adminService.getAllEvents({ search: search || undefined, limit: 50 });
        setEvents(res.events);
      }
    } catch (e) {
      showToast(e instanceof Error ? e.message : 'Failed to load', 'error');
    } finally {
      setLoading(false);
    }
  }, [tab, search, showToast]);

  React.useEffect(() => {
    const t = setTimeout(() => void load(), 300);
    return () => clearTimeout(t);
  }, [load]);

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <AdminScreenHeader title="Listings" borderTitle />
      <View style={styles.tabs}>
        {(['venues', 'events'] as const).map((t) => (
          <TouchableOpacity key={t} style={[styles.tab, tab === t && styles.tabActive]} onPress={() => setTab(t)}>
            <Text style={[styles.tabText, tab === t && styles.tabTextActive]}>{t}</Text>
          </TouchableOpacity>
        ))}
      </View>
      <View style={styles.searchWrap}>
        <Feather name="search" size={18} color={Colors.textMuted} />
        <TextInput style={styles.search} placeholder="Search..." placeholderTextColor={Colors.textMuted} value={search} onChangeText={setSearch} />
      </View>
      {loading ? <ActivityIndicator color={Colors.accent} style={{ marginTop: 24 }} /> : (
        <FlatList
          data={tab === 'venues' ? venues : events}
          keyExtractor={(item) => getId(item)}
          contentContainerStyle={{ padding: 16, paddingBottom: 100 }}
          refreshControl={<RefreshControl refreshing={loading} onRefresh={() => void load()} tintColor={Colors.accent} />}
          ListEmptyComponent={<EmptyState title="No listings" message="No venues or events match your filters." />}
          renderItem={({ item }) =>
            tab === 'venues' ? (
              <VenueApprovalCard
                venue={item}
                onPress={() => router.push(`/admin/venue/${getId(item)}` as never)}
                onApprove={async (id) => { await adminService.approveVenue(id); showToast('Approved', 'success'); void load(); }}
                onReject={async (id, r) => { await adminService.rejectVenue(id, r); showToast('Rejected', 'success'); void load(); }}
              />
            ) : (
              <EventApprovalCard event={item} onPress={() => router.push(`/admin/event/${getId(item)}` as never)} />
            )
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },
  tabs: { flexDirection: 'row', paddingHorizontal: 16, gap: 8, marginBottom: 8 },
  tab: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 100, backgroundColor: Colors.surface },
  tabActive: { borderColor: Colors.accent, borderWidth: 1, backgroundColor: 'rgba(230,81,0,0.15)' },
  tabText: { color: Colors.textSecondary, textTransform: 'capitalize', fontFamily: 'Inter_500Medium' },
  tabTextActive: { color: Colors.accent },
  searchWrap: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.surface, marginHorizontal: 16, borderRadius: 12, paddingHorizontal: 12, gap: 8 },
  search: { flex: 1, color: 'white', paddingVertical: 12 },
});
