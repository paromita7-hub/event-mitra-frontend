import React, { useCallback, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Switch, TextInput } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import { Colors } from '../../../constants/colors';
import { AdminScreenHeader } from '../../../components/admin/AdminScreenHeader';
import { useAuth } from '../../../constants/authStore';
import * as adminService from '../../../services/adminService';
import { useToast } from '../../../contexts/ToastContext';

const links = [
  { label: 'Bookings Overview', path: '/admin/bookings' },
  { label: 'Ticket Sales', path: '/admin/tickets' },
  { label: 'Reviews', path: '/admin/reviews' },
  { label: 'Disputes', path: '/admin/disputes' },
  { label: 'Platform Notifications', path: '/admin/notifications' },
  { label: 'Audit Log', path: '/admin/audit-log' },
];

export default function AdminSettings() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { user, logout } = useAuth();
  const { showToast } = useToast();
  const [settings, setSettings] = useState<Awaited<ReturnType<typeof adminService.getSettings>> | null>(null);
  const [commission, setCommission] = useState('');
  const [maintenance, setMaintenance] = useState(false);

  const load = useCallback(async () => {
    const s = await adminService.getSettings();
    setSettings(s);
    setCommission(String(s.commissionRate));
    setMaintenance(s.maintenanceMode);
  }, []);

  React.useEffect(() => { void load(); }, [load]);

  const saveCommission = async () => {
    const rate = parseInt(commission, 10);
    if (rate < 1 || rate > 50) return showToast('Commission must be 1-50%', 'error');
    await adminService.updateSettings({ commissionRate: rate });
    showToast('Settings saved', 'success');
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <AdminScreenHeader title="Settings" borderTitle />
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 100 }}>
        <View style={styles.profile}>
          <View style={styles.avatar}><Text style={styles.avatarText}>EA</Text></View>
          <Text style={styles.name}>EventMitra Admin</Text>
          <Text style={styles.email}>{user?.email || 'admin@eventmitra.com'}</Text>
          <View style={styles.adminPill}><Text style={styles.adminPillText}>ADMIN</Text></View>
          <Text style={styles.sub}>Platform Owner</Text>
        </View>
        <Text style={styles.section}>Platform Settings</Text>
        <View style={styles.row}>
          <Text style={styles.rowLabel}>Platform Commission</Text>
          <TextInput style={styles.input} value={commission} onChangeText={setCommission} keyboardType="number-pad" />
          <TouchableOpacity onPress={() => void saveCommission()}><Feather name="check" size={20} color={Colors.accent} /></TouchableOpacity>
        </View>
        <View style={styles.row}>
          <Text style={styles.rowLabel}>Maintenance Mode</Text>
          <Switch value={maintenance} onValueChange={(v) => { setMaintenance(v); void adminService.updateSettings({ maintenanceMode: v }); }} trackColor={{ true: Colors.warning }} />
        </View>
        <View style={styles.row}><Text style={styles.rowLabel}>Support Email</Text><Text style={styles.rowVal}>{settings?.supportEmail}</Text></View>
        <View style={styles.row}><Text style={styles.rowLabel}>App Version</Text><Text style={styles.rowVal}>v{settings?.appVersion || '1.0.0'}</Text></View>
        <Text style={styles.section}>Management</Text>
        {links.map((l) => (
          <TouchableOpacity key={l.path} style={styles.linkRow} onPress={() => router.push(l.path as never)}>
            <Text style={styles.linkLabel}>{l.label}</Text>
            <Feather name="chevron-right" size={20} color={Colors.textMuted} />
          </TouchableOpacity>
        ))}
        <TouchableOpacity style={styles.signOut} onPress={() => { logout(); router.replace('/auth/welcome' as never); }}>
          <Text style={styles.signOutText}>Sign Out</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },
  profile: { alignItems: 'center', marginBottom: 24 },
  avatar: { width: 80, height: 80, borderRadius: 40, backgroundColor: Colors.adminBadge, alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: 'white', fontFamily: 'Outfit_700Bold', fontSize: 28 },
  name: { color: 'white', fontFamily: 'Outfit_700Bold', fontSize: 22, marginTop: 12 },
  email: { color: Colors.textSecondary, marginTop: 4 },
  adminPill: { backgroundColor: Colors.adminBadge, paddingHorizontal: 12, paddingVertical: 4, borderRadius: 100, marginTop: 8 },
  adminPillText: { color: 'white', fontSize: 11, fontFamily: 'Inter_600SemiBold' },
  sub: { color: Colors.textMuted, fontSize: 12, marginTop: 4 },
  section: { color: 'white', fontFamily: 'Outfit_700Bold', fontSize: 16, marginTop: 16, marginBottom: 8, borderLeftWidth: 3, borderLeftColor: Colors.adminAccent, paddingLeft: 10 },
  row: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.surface, padding: 14, borderRadius: 12, marginBottom: 8, gap: 8 },
  rowLabel: { flex: 1, color: 'white', fontFamily: 'Inter_500Medium' },
  rowVal: { color: Colors.textSecondary },
  input: { color: Colors.accent, width: 48, textAlign: 'right', fontFamily: 'Inter_600SemiBold' },
  linkRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: Colors.surface, padding: 16, borderRadius: 12, marginBottom: 8 },
  linkLabel: { color: 'white', fontFamily: 'Inter_500Medium' },
  signOut: { marginTop: 24, padding: 16, borderRadius: 12, borderWidth: 1, borderColor: Colors.error, alignItems: 'center' },
  signOutText: { color: Colors.error, fontFamily: 'Inter_600SemiBold' },
});
