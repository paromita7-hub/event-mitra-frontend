import React, { useEffect, useState } from 'react';
import { View, StyleSheet, FlatList, ActivityIndicator } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors } from '../../constants/colors';
import { AdminScreenHeader } from '../../components/admin/AdminScreenHeader';
import { AdminReviewCard } from '../../components/admin/AdminReviewCard';
import * as adminService from '../../services/adminService';
import { getId } from '../../utils/adminFormat';
import { useToast } from '../../contexts/ToastContext';

export default function AdminReviews() {
  const insets = useSafeAreaInsets();
  const { showToast } = useToast();
  const [reviews, setReviews] = useState<Record<string, unknown>[]>([]);

  const load = () => adminService.getAllReviews({ limit: 50 }).then((r) => setReviews(r.reviews));

  useEffect(() => { void load(); }, []);

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <AdminScreenHeader title="Reviews" showBack />
      <FlatList
        data={reviews}
        keyExtractor={(r) => getId(r)}
        contentContainerStyle={{ padding: 16 }}
        renderItem={({ item }) => (
          <AdminReviewCard
            review={item}
            onRemove={async () => {
              await adminService.removeReview(getId(item));
              showToast('Review removed', 'success');
              void load();
            }}
          />
        )}
        ListEmptyComponent={<ActivityIndicator color={Colors.accent} style={{ marginTop: 24 }} />}
      />
    </View>
  );
}

const styles = StyleSheet.create({ container: { flex: 1, backgroundColor: Colors.bg } });
