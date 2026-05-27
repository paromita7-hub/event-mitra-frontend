import React, { useCallback, useState } from 'react';
import { View, StyleSheet, FlatList, RefreshControl, ActivityIndicator } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Colors } from '../../constants/colors';
import { AdminScreenHeader } from '../../components/admin/AdminScreenHeader';
import { PlatformBookingCard } from '../../components/admin/PlatformBookingCard';
import * as adminService from '../../services/adminService';
import { getId } from '../../utils/adminFormat';
import { EmptyState } from '../../components/EmptyState';

export default function AdminBookings() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [bookings, setBookings] = useState<Record<string, unknown>[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    const res = await adminService.getAllBookings({ limit: 50 });
    setBookings(res.bookings);
    setLoading(false);
  }, []);

  React.useEffect(() => { void load(); }, [load]);

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <AdminScreenHeader title="All Bookings" showBack />
      {loading ? <ActivityIndicator color={Colors.accent} style={{ marginTop: 24 }} /> : (
        <FlatList
          data={bookings}
          keyExtractor={(b) => getId(b)}
          renderItem={({ item }) => <PlatformBookingCard booking={item} onPress={() => router.push(`/admin/booking/${getId(item)}` as never)} />}
          contentContainerStyle={{ padding: 16, paddingBottom: 40 }}
          refreshControl={<RefreshControl refreshing={loading} onRefresh={() => void load()} tintColor={Colors.accent} />}
          ListEmptyComponent={<EmptyState title="No bookings" message="No bookings on the platform yet." />}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({ container: { flex: 1, backgroundColor: Colors.bg } });
