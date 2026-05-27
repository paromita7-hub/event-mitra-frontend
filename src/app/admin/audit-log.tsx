import React, { useEffect, useState } from 'react';
import { View, StyleSheet, FlatList, ActivityIndicator } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors } from '../../constants/colors';
import { AdminScreenHeader } from '../../components/admin/AdminScreenHeader';
import { AuditLogItem } from '../../components/admin/AuditLogItem';
import * as adminService from '../../services/adminService';
import { getId } from '../../utils/adminFormat';

export default function AdminAuditLog() {
  const insets = useSafeAreaInsets();
  const [logs, setLogs] = useState<Record<string, unknown>[]>([]);

  useEffect(() => {
    void adminService.getAuditLog({ limit: 50 }).then((r) => setLogs(r.logs));
  }, []);

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <AdminScreenHeader title="Audit Log" showBack />
      <FlatList
        data={logs}
        keyExtractor={(l) => getId(l)}
        contentContainerStyle={{ paddingHorizontal: 16 }}
        renderItem={({ item }) => <AuditLogItem log={item} />}
        ListEmptyComponent={<ActivityIndicator color={Colors.accent} style={{ marginTop: 24 }} />}
      />
    </View>
  );
}

const styles = StyleSheet.create({ container: { flex: 1, backgroundColor: Colors.bg } });
