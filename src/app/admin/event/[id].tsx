import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, Switch } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors } from '../../../constants/colors';
import { AdminScreenHeader } from '../../../components/admin/AdminScreenHeader';
import { StatusBadge } from '../../../components/admin/StatusHelpers';
import * as adminService from '../../../services/adminService';
import { useToast } from '../../../contexts/ToastContext';
import { formatDate } from '../../../utils/adminFormat';

export default function AdminEventDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { showToast } = useToast();
  const [event, setEvent] = useState<Record<string, unknown> | null>(null);

  useEffect(() => {
    if (id) void adminService.getEventById(id).then((d) => setEvent(d.event));
  }, [id]);

  if (!event) return <SafeAreaView style={styles.container}><ActivityIndicator color={Colors.accent} /></SafeAreaView>;

  return (
    <SafeAreaView style={styles.container}>
      <AdminScreenHeader title={String(event.title)} showBack />
      <ScrollView contentContainerStyle={{ padding: 16 }}>
        <StatusBadge status={String(event.status)} />
        <Text style={styles.muted}>{formatDate(String(event.date))} · {String(event.city)}</Text>
        <View style={styles.row}>
          <Text style={styles.rowLabel}>Featured</Text>
          <Switch
            value={!!event.isFeatured}
            onValueChange={async (v) => {
              await adminService.featureEvent(String(id), v);
              showToast(v ? 'Featured' : 'Unfeatured', 'success');
              const d = await adminService.getEventById(String(id));
              setEvent(d.event);
            }}
            trackColor={{ true: Colors.accent }}
          />
        </View>
        <TouchableOpacity style={styles.btn} onPress={async () => { await adminService.pauseEvent(String(id)); showToast('Paused', 'success'); }}><Text style={styles.btnText}>Pause Event</Text></TouchableOpacity>
        <TouchableOpacity style={styles.outline} onPress={async () => { await adminService.cancelEvent(String(id), 'Admin cancellation'); showToast('Cancelled', 'success'); router.back(); }}><Text style={styles.outlineText}>Cancel Event</Text></TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },
  muted: { color: Colors.textSecondary, marginTop: 12 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 16 },
  rowLabel: { color: 'white', fontFamily: 'Inter_500Medium' },
  btn: { marginTop: 24, backgroundColor: Colors.accent, padding: 14, borderRadius: 12, alignItems: 'center' },
  btnText: { color: 'white', fontFamily: 'Inter_600SemiBold' },
  outline: { marginTop: 8, padding: 14, borderRadius: 12, borderWidth: 1, borderColor: Colors.error, alignItems: 'center' },
  outlineText: { color: Colors.error },
});
