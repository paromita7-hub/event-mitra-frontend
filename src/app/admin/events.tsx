import React, { useEffect, useState } from 'react';
import { View, StyleSheet, FlatList, ActivityIndicator } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Colors } from '../../constants/colors';
import { AdminScreenHeader } from '../../components/admin/AdminScreenHeader';
import { EventApprovalCard } from '../../components/admin/EventApprovalCard';
import * as adminService from '../../services/adminService';
import { getId } from '../../utils/adminFormat';

export default function AdminEvents() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [events, setEvents] = useState<Record<string, unknown>[]>([]);

  useEffect(() => {
    void adminService.getAllEvents({ limit: 50 }).then((r) => setEvents(r.events));
  }, []);

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <AdminScreenHeader title="All Events" showBack />
      <FlatList data={events} keyExtractor={(e) => getId(e)} contentContainerStyle={{ padding: 16 }} renderItem={({ item }) => <EventApprovalCard event={item} onPress={() => router.push(`/admin/event/${getId(item)}` as never)} />} ListHeaderComponent={events.length ? null : <ActivityIndicator color={Colors.accent} />} />
    </View>
  );
}

const styles = StyleSheet.create({ container: { flex: 1, backgroundColor: Colors.bg } });
