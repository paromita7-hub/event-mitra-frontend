import React, { useCallback, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors } from '../../../constants/colors';
import { AdminScreenHeader } from '../../../components/admin/AdminScreenHeader';
import { StatusBadge } from '../../../components/admin/StatusHelpers';
import { AuthButton } from '../../../components/auth/AuthButton';
import * as adminService from '../../../services/adminService';
import { useToast } from '../../../contexts/ToastContext';
import { useAuth } from '../../../constants/authStore';
import type { Dispute } from '../../../types/admin';

export default function AdminDisputeDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { showToast } = useToast();
  const { user } = useAuth();
  const [dispute, setDispute] = useState<Dispute | null>(null);
  const [reply, setReply] = useState('');
  const [resolution, setResolution] = useState('');
  const [refundAmount, setRefundAmount] = useState('');

  const load = useCallback(async () => {
    if (!id) return;
    const d = await adminService.getDisputeById(id);
    setDispute(d.dispute as Dispute);
  }, [id]);

  React.useEffect(() => { void load(); }, [load]);

  if (!dispute) {
    return (
      <SafeAreaView style={styles.container}>
        <ActivityIndicator color={Colors.accent} />
      </SafeAreaView>
    );
  }

  const messages = dispute.messages || [];
  const assignedToMe = user?.id && String(dispute.assignedTo) === String(user.id);
  const booking =
    dispute.booking && typeof dispute.booking === 'object' ? dispute.booking : null;

  return (
    <SafeAreaView style={styles.container}>
      <AdminScreenHeader title={dispute.disputeRef} showBack />
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
        <StatusBadge status={dispute.status} />
        <Text style={styles.title}>{dispute.title}</Text>
        <Text style={styles.desc}>{dispute.description}</Text>

        {booking ? (
          <View style={styles.bookingCard}>
            <Text style={styles.bookingLabel}>Linked booking</Text>
            <Text style={styles.bookingRef}>{booking.bookingRef}</Text>
            <Text style={styles.bookingMeta}>Status: {booking.status}</Text>
          </View>
        ) : null}

        {messages.map((m, i) => (
          <View key={i} style={styles.msg}>
            <Text style={styles.msgRole}>{m.senderRole}</Text>
            <Text style={styles.msgText}>{m.text}</Text>
          </View>
        ))}

        <TouchableOpacity
          style={[styles.assignBtn, assignedToMe && styles.assignDone]}
          disabled={assignedToMe}
          onPress={async () => {
            await adminService.assignDispute(String(id));
            showToast('Assigned to you', 'success');
            void load();
          }}
        >
          <Text style={styles.assignText}>{assignedToMe ? 'Assigned to you ✓' : 'Assign to me'}</Text>
        </TouchableOpacity>

        <TextInput style={styles.input} placeholder="Admin reply..." placeholderTextColor={Colors.textMuted} value={reply} onChangeText={setReply} multiline />
        <AuthButton label="Send Message" variant="primary" onPress={async () => {
          if (!reply.trim()) return;
          await adminService.sendDisputeMessage(String(id), reply.trim());
          setReply('');
          void load();
        }} />

        {dispute.status !== 'resolved' && dispute.status !== 'closed' && (
          <>
            <TextInput style={styles.input} placeholder="Resolution notes" placeholderTextColor={Colors.textMuted} value={resolution} onChangeText={setResolution} multiline />
            <TextInput style={styles.input} placeholder="Refund amount (optional)" placeholderTextColor={Colors.textMuted} value={refundAmount} onChangeText={setRefundAmount} keyboardType="numeric" />
            <AuthButton label="Resolve Dispute" variant="primary" onPress={async () => {
              await adminService.resolveDispute(String(id), resolution, refundAmount ? Number(refundAmount) : undefined);
              showToast('Resolved', 'success');
              void load();
            }} />
            <TouchableOpacity onPress={async () => { await adminService.closeDispute(String(id)); showToast('Closed', 'success'); void load(); }}>
              <Text style={styles.close}>Close without resolution</Text>
            </TouchableOpacity>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },
  title: { color: 'white', fontFamily: 'Outfit_700Bold', fontSize: 18, marginTop: 12 },
  desc: { color: Colors.textSecondary, marginTop: 8 },
  bookingCard: { backgroundColor: Colors.surface, borderRadius: 12, padding: 12, marginTop: 12 },
  bookingLabel: { color: Colors.textMuted, fontSize: 11 },
  bookingRef: { color: 'white', fontFamily: 'Inter_600SemiBold', marginTop: 4 },
  bookingMeta: { color: Colors.textSecondary, fontSize: 12, marginTop: 4 },
  msg: { backgroundColor: Colors.surface, borderRadius: 12, padding: 12, marginTop: 8 },
  msgRole: { color: Colors.adminBadge, fontSize: 11, fontFamily: 'Inter_600SemiBold' },
  msgText: { color: 'white', marginTop: 4 },
  assignBtn: { marginTop: 16, padding: 12, borderRadius: 12, borderWidth: 1, borderColor: Colors.accent, alignItems: 'center' },
  assignDone: { borderColor: Colors.success },
  assignText: { color: Colors.accent, fontFamily: 'Inter_600SemiBold' },
  input: { backgroundColor: Colors.surface, borderRadius: 12, padding: 14, color: 'white', marginTop: 16, minHeight: 80, textAlignVertical: 'top' },
  close: { color: Colors.textSecondary, textAlign: 'center', marginTop: 12 },
});
