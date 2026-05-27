import React, { useCallback, useState } from 'react';
import { View, StyleSheet, FlatList, TouchableOpacity, Text } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { Colors } from '../../constants/colors';
import { AdminScreenHeader } from '../../components/admin/AdminScreenHeader';
import { PlatformNotificationCard } from '../../components/admin/PlatformNotificationCard';
import { SendNotificationSheet } from '../../components/admin/SendNotificationSheet';
import * as adminService from '../../services/adminService';
import { getId } from '../../utils/adminFormat';
import { useToast } from '../../contexts/ToastContext';

export default function AdminNotifications() {
  const insets = useSafeAreaInsets();
  const { showToast } = useToast();
  const [list, setList] = useState<Record<string, unknown>[]>([]);
  const [sheetOpen, setSheetOpen] = useState(false);

  const load = useCallback(async () => {
    setList(await adminService.getPlatformNotifications());
  }, []);

  React.useEffect(() => { void load(); }, [load]);

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <AdminScreenHeader
        title="Platform Notifications"
        showBack
        right={<TouchableOpacity onPress={() => setSheetOpen(true)}><Feather name="plus" size={22} color="white" /></TouchableOpacity>}
      />
      <FlatList
        data={list}
        keyExtractor={(n) => getId(n)}
        contentContainerStyle={{ padding: 16 }}
        renderItem={({ item }) => (
          <View>
            <PlatformNotificationCard notification={item} />
            {item.isActive !== false ? (
              <TouchableOpacity
                style={styles.deactivate}
                onPress={async () => {
                  await adminService.deactivateNotification(getId(item));
                  showToast('Deactivated', 'success');
                  void load();
                }}
              >
                <Text style={styles.deactivateText}>Deactivate</Text>
              </TouchableOpacity>
            ) : (
              <Text style={styles.inactive}>Inactive</Text>
            )}
          </View>
        )}
      />
      <SendNotificationSheet
        visible={sheetOpen}
        onClose={() => setSheetOpen(false)}
        onSend={async (data) => {
          const res = await adminService.sendPlatformNotification(data);
          showToast(`Sent to ${res.recipientCount} users`, 'success');
          void load();
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },
  deactivate: { alignSelf: 'flex-end', marginTop: -8, marginBottom: 12 },
  deactivateText: { color: Colors.error, fontSize: 12, fontFamily: 'Inter_600SemiBold' },
  inactive: { color: Colors.textMuted, fontSize: 11, alignSelf: 'flex-end', marginBottom: 12 },
});
