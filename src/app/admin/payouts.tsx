import React, { useCallback, useState } from 'react';
import { View, Text, StyleSheet, FlatList, RefreshControl, ActivityIndicator, TextInput, Modal, TouchableOpacity } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors } from '../../constants/colors';
import { AdminScreenHeader } from '../../components/admin/AdminScreenHeader';
import { PayoutManagementCard } from '../../components/admin/PayoutManagementCard';
import * as adminService from '../../services/adminService';
import { getId, formatINR } from '../../utils/adminFormat';
import { useToast } from '../../contexts/ToastContext';

export default function AdminPayouts() {
  const insets = useSafeAreaInsets();
  const { showToast } = useToast();
  const [payouts, setPayouts] = useState<Record<string, unknown>[]>([]);
  const [summary, setSummary] = useState<{ totalPaid: number; processing: number; upcoming: number } | null>(null);
  const [loading, setLoading] = useState(true);
  const [paidModal, setPaidModal] = useState<string | null>(null);
  const [txnId, setTxnId] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    const [p, s] = await Promise.all([adminService.getAllPayouts({ limit: 50 }), adminService.getPayoutSummary()]);
    setPayouts(p.payouts);
    setSummary(s);
    setLoading(false);
  }, []);

  React.useEffect(() => { void load(); }, [load]);

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <AdminScreenHeader title="Payout Management" showBack />
      {summary && (
        <View style={styles.summary}>
          <Text style={styles.sumText}>Paid {formatINR(summary.totalPaid, true)}</Text>
          <Text style={styles.sumText}>Processing {formatINR(summary.processing, true)}</Text>
          <Text style={styles.sumText}>Upcoming {formatINR(summary.upcoming, true)}</Text>
        </View>
      )}
      {loading ? <ActivityIndicator color={Colors.accent} /> : (
        <FlatList
          data={payouts}
          keyExtractor={(p) => getId(p)}
          contentContainerStyle={{ padding: 16 }}
          refreshControl={<RefreshControl refreshing={loading} onRefresh={() => void load()} tintColor={Colors.accent} />}
          renderItem={({ item }) => (
            <PayoutManagementCard
              payout={item}
              onProcess={async () => { await adminService.processPayout(getId(item)); showToast('Processing', 'success'); void load(); }}
              onMarkPaid={() => setPaidModal(getId(item))}
            />
          )}
        />
      )}
      <Modal visible={!!paidModal} transparent animationType="slide">
        <View style={styles.modal}>
          <Text style={styles.modalTitle}>Transaction ID</Text>
          <TextInput style={styles.input} value={txnId} onChangeText={setTxnId} placeholder="Enter transaction ID" placeholderTextColor={Colors.textMuted} />
          <TouchableOpacity style={styles.confirm} onPress={async () => {
            if (!paidModal || !txnId.trim()) return;
            await adminService.markPayoutPaid(paidModal, txnId.trim());
            showToast('Marked paid', 'success');
            setPaidModal(null);
            setTxnId('');
            void load();
          }}><Text style={styles.confirmText}>Confirm Paid</Text></TouchableOpacity>
          <TouchableOpacity onPress={() => setPaidModal(null)}><Text style={styles.cancel}>Cancel</Text></TouchableOpacity>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },
  summary: { flexDirection: 'row', paddingHorizontal: 16, gap: 8, marginBottom: 8 },
  sumText: { color: Colors.textSecondary, fontSize: 11, backgroundColor: Colors.surface, padding: 8, borderRadius: 8 },
  modal: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.5)' },
  modalTitle: { backgroundColor: Colors.surfaceHigh, padding: 24, color: 'white', fontFamily: 'Outfit_700Bold' },
  input: { backgroundColor: Colors.surface, marginHorizontal: 24, padding: 14, borderRadius: 12, color: 'white' },
  confirm: { margin: 24, backgroundColor: Colors.success, padding: 14, borderRadius: 12, alignItems: 'center' },
  confirmText: { color: 'white', fontFamily: 'Inter_600SemiBold' },
  cancel: { textAlign: 'center', color: Colors.textSecondary, marginBottom: 32 },
});
