import React, { useCallback, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors } from '../../../constants/colors';
import { AdminScreenHeader } from '../../../components/admin/AdminScreenHeader';
import { StatusBadge, userStatusLabel } from '../../../components/admin/StatusHelpers';
import { SuspendConfirmSheet } from '../../../components/admin/SuspendConfirmSheet';
import { NotifyUserSheet } from '../../../components/admin/NotifyUserSheet';
import { RejectReasonSheet } from '../../../components/admin/RejectReasonSheet';
import * as adminService from '../../../services/adminService';
import { formatINR, getInitials } from '../../../utils/adminFormat';
import { useToast } from '../../../contexts/ToastContext';

export default function AdminUserDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { showToast } = useToast();
  const [data, setData] = useState<Awaited<ReturnType<typeof adminService.getUserById>> | null>(null);
  const [suspendOpen, setSuspendOpen] = useState(false);
  const [notifyOpen, setNotifyOpen] = useState(false);
  const [banOpen, setBanOpen] = useState(false);

  const load = useCallback(async () => {
    if (!id) return;
    setData(await adminService.getUserById(id));
  }, [id]);

  React.useEffect(() => { void load(); }, [load]);

  const user = data?.user as Record<string, unknown> | undefined;
  if (!user) return <SafeAreaView style={styles.container}><ActivityIndicator color={Colors.accent} /></SafeAreaView>;

  return (
    <SafeAreaView style={styles.container}>
      <AdminScreenHeader title="Customer Profile" showBack />
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
        <View style={styles.card}>
          <View style={styles.avatar}><Text style={styles.initials}>{getInitials(String(user.firstName), String(user.lastName))}</Text></View>
          <Text style={styles.name}>{String(user.firstName)} {String(user.lastName)}</Text>
          <Text style={styles.muted}>{String(user.email)}</Text>
          <StatusBadge status={userStatusLabel(user as { isActive?: boolean; isBanned?: boolean })} />
        </View>
        <View style={styles.stats}>
          <Stat label="Bookings" value={String(data?.bookingCount || 0)} />
          <Stat label="Tickets" value={String(data?.ticketCount || 0)} />
          <Stat label="Reviews" value={String(data?.reviewCount || 0)} />
        </View>
        {!user.isBanned && user.isActive !== false && (
          <TouchableOpacity style={styles.btnWarn} onPress={() => setSuspendOpen(true)}>
            <Text style={styles.btnWarnText}>Suspend Account</Text>
          </TouchableOpacity>
        )}
        {user.isActive === false && !user.isBanned && (
          <TouchableOpacity style={styles.btnOk} onPress={async () => { await adminService.activateUser(String(id)); showToast('Activated', 'success'); void load(); }}>
            <Text style={styles.btnOkText}>Activate Account</Text>
          </TouchableOpacity>
        )}
        {user.isBanned && (
          <TouchableOpacity style={styles.btnOk} onPress={async () => { await adminService.liftBan(String(id)); showToast('Ban lifted', 'success'); void load(); }}>
            <Text style={styles.btnOkText}>Lift Ban</Text>
          </TouchableOpacity>
        )}
        <TouchableOpacity style={styles.btnOutline} onPress={() => setNotifyOpen(true)}>
          <Text style={styles.btnOutlineText}>Send Notification</Text>
        </TouchableOpacity>
        {!user.isBanned && (
          <TouchableOpacity style={styles.btnDanger} onPress={() => setBanOpen(true)}>
            <Text style={styles.btnDangerText}>Ban Account</Text>
          </TouchableOpacity>
        )}
        <TouchableOpacity onPress={() => router.push(`/admin/bookings?customerId=${id}` as never)}><Text style={styles.link}>View all bookings →</Text></TouchableOpacity>
      </ScrollView>
      <SuspendConfirmSheet visible={suspendOpen} userName={String(user.firstName)} onClose={() => setSuspendOpen(false)} onConfirm={async (r) => { await adminService.suspendUser(String(id), r); showToast('Suspended', 'success'); void load(); }} />
      <NotifyUserSheet
        visible={notifyOpen}
        onClose={() => setNotifyOpen(false)}
        onSend={async (title, message) => {
          await adminService.notifyUser(String(id), title, message);
          showToast('Notification sent', 'success');
        }}
      />
      <RejectReasonSheet
        visible={banOpen}
        title="Ban account"
        onClose={() => setBanOpen(false)}
        onConfirm={async (reason) => {
          await adminService.banUser(String(id), reason);
          showToast('Banned', 'success');
          void load();
        }}
      />
    </SafeAreaView>
  );
}

const Stat = ({ label, value }: { label: string; value: string }) => (
  <View style={styles.stat}><Text style={styles.statVal}>{value}</Text><Text style={styles.statLabel}>{label}</Text></View>
);

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },
  card: { alignItems: 'center', backgroundColor: Colors.surface, borderRadius: 20, padding: 24 },
  avatar: { width: 80, height: 80, borderRadius: 40, backgroundColor: 'rgba(230,81,0,0.2)', alignItems: 'center', justifyContent: 'center' },
  initials: { color: Colors.accent, fontFamily: 'Outfit_700Bold', fontSize: 28 },
  name: { color: 'white', fontFamily: 'Outfit_700Bold', fontSize: 22, marginTop: 12 },
  muted: { color: Colors.textSecondary, marginTop: 4 },
  stats: { flexDirection: 'row', gap: 8, marginTop: 16 },
  stat: { flex: 1, backgroundColor: Colors.surface, borderRadius: 12, padding: 14, alignItems: 'center' },
  statVal: { color: 'white', fontFamily: 'Outfit_700Bold', fontSize: 20 },
  statLabel: { color: Colors.textMuted, fontSize: 11, marginTop: 4 },
  btnWarn: { marginTop: 24, padding: 14, borderRadius: 12, borderWidth: 1, borderColor: Colors.warning, alignItems: 'center' },
  btnWarnText: { color: Colors.warning, fontFamily: 'Inter_600SemiBold' },
  btnOk: { marginTop: 8, padding: 14, borderRadius: 12, borderWidth: 1, borderColor: Colors.success, alignItems: 'center' },
  btnOkText: { color: Colors.success, fontFamily: 'Inter_600SemiBold' },
  btnDanger: { marginTop: 8, padding: 14, borderRadius: 12, borderWidth: 1, borderColor: Colors.error, alignItems: 'center' },
  btnDangerText: { color: Colors.error, fontFamily: 'Inter_600SemiBold' },
  link: { color: Colors.accent, marginTop: 16, textAlign: 'center' },
  btnOutline: { marginTop: 8, padding: 14, borderRadius: 12, borderWidth: 1, borderColor: Colors.accent, alignItems: 'center' },
  btnOutlineText: { color: Colors.accent, fontFamily: 'Inter_600SemiBold' },
});
