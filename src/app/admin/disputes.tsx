import React, { useCallback, useState } from 'react';
import { View, StyleSheet, FlatList, RefreshControl, ActivityIndicator } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Colors } from '../../constants/colors';
import { AdminScreenHeader } from '../../components/admin/AdminScreenHeader';
import { DisputeCard } from '../../components/admin/DisputeCard';
import * as adminService from '../../services/adminService';
import { getId } from '../../utils/adminFormat';
import { EmptyState } from '../../components/EmptyState';

export default function AdminDisputes() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [disputes, setDisputes] = useState<Record<string, unknown>[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    const res = await adminService.getAllDisputes({ limit: 50 });
    setDisputes(res.disputes);
    setLoading(false);
  }, []);

  React.useEffect(() => { void load(); }, [load]);

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <AdminScreenHeader title="Disputes & Support" showBack />
      {loading ? <ActivityIndicator color={Colors.accent} style={{ marginTop: 24 }} /> : (
        <FlatList
          data={disputes}
          keyExtractor={(d) => getId(d)}
          renderItem={({ item }) => <DisputeCard dispute={item} onPress={() => router.push(`/admin/dispute/${getId(item)}` as never)} />}
          contentContainerStyle={{ padding: 16, paddingBottom: 40 }}
          refreshControl={<RefreshControl refreshing={loading} onRefresh={() => void load()} tintColor={Colors.accent} />}
          ListEmptyComponent={<EmptyState title="No disputes" message="All clear — no support tickets." />}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({ container: { flex: 1, backgroundColor: Colors.bg } });
