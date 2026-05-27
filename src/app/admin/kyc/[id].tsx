import React, { useCallback, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Linking, ActivityIndicator } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors } from '../../../constants/colors';
import { AdminScreenHeader } from '../../../components/admin/AdminScreenHeader';
import { RejectReasonSheet } from '../../../components/admin/RejectReasonSheet';
import { AuthButton } from '../../../components/auth/AuthButton';
import * as adminService from '../../../services/adminService';
import { formatDate } from '../../../utils/adminFormat';
import { useToast } from '../../../contexts/ToastContext';

export default function AdminKYCReview() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { showToast } = useToast();
  const [profile, setProfile] = useState<Record<string, unknown> | null>(null);
  const [rejectOpen, setRejectOpen] = useState(false);

  const load = useCallback(async () => {
    if (!id) return;
    setProfile(await adminService.getKYCDetail(id));
  }, [id]);

  React.useEffect(() => { void load(); }, [load]);

  if (!profile) return <SafeAreaView style={styles.container}><ActivityIndicator color={Colors.accent} /></SafeAreaView>;

  const user = (profile.user && typeof profile.user === 'object' ? profile.user : {}) as Record<string, unknown>;
  const docs = Array.isArray(profile.kycDocuments) ? profile.kycDocuments : [];

  return (
    <SafeAreaView style={styles.container}>
      <AdminScreenHeader title="KYC Review" showBack />
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
        <View style={styles.card}>
          <Text style={styles.name}>{String(profile.businessName)}</Text>
          <Text style={styles.muted}>{String(user.firstName)} {String(user.lastName)} · {String(user.email)}</Text>
          <Text style={styles.muted}>Submitted {formatDate(String(profile.updatedAt || profile.createdAt))}</Text>
        </View>
        {docs.map((d: Record<string, unknown>, i: number) => (
          <View key={i} style={styles.doc}>
            <Text style={styles.docType}>{String(d.type || 'Document')}</Text>
            {d.url ? <TouchableOpacity onPress={() => Linking.openURL(String(d.url))}><Text style={styles.link}>View Document</Text></TouchableOpacity> : null}
          </View>
        ))}
        <AuthButton label="✓ Approve KYC" variant="primary" fullWidth onPress={async () => { await adminService.approveKYC(String(id)); showToast('KYC Approved', 'success'); router.back(); }} />
        <TouchableOpacity style={styles.reject} onPress={() => setRejectOpen(true)}><Text style={styles.rejectText}>✗ Reject KYC</Text></TouchableOpacity>
      </ScrollView>
      <RejectReasonSheet visible={rejectOpen} title="Reject KYC" onClose={() => setRejectOpen(false)} onConfirm={async (r) => { await adminService.rejectKYC(String(id), r); showToast('KYC Rejected', 'success'); router.back(); }} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },
  card: { backgroundColor: Colors.surface, borderRadius: 16, padding: 16, marginBottom: 16 },
  name: { color: 'white', fontFamily: 'Outfit_700Bold', fontSize: 20 },
  muted: { color: Colors.textSecondary, marginTop: 4 },
  doc: { backgroundColor: Colors.surface, borderRadius: 12, padding: 14, marginBottom: 8 },
  docType: { color: 'white', fontFamily: 'Inter_600SemiBold' },
  link: { color: Colors.accent, marginTop: 8 },
  reject: { marginTop: 12, padding: 14, borderRadius: 12, borderWidth: 1, borderColor: Colors.error, alignItems: 'center' },
  rejectText: { color: Colors.error, fontFamily: 'Inter_600SemiBold' },
});
