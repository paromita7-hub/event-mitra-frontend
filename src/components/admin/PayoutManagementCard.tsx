import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Colors } from '../../constants/colors';
import { StatusBadge } from './StatusHelpers';
import { formatINR, getInitials } from '../../utils/adminFormat';

type Props = {
  payout: Record<string, unknown>;
  onProcess?: () => void;
  onMarkPaid?: () => void;
};

export const PayoutManagementCard: React.FC<Props> = ({ payout, onProcess, onMarkPaid }) => {
  const profile = payout.organizerProfile as { businessName?: string } | undefined;
  const org = payout.organizer as { firstName?: string; lastName?: string } | undefined;
  const bank = payout.bankSnapshot as { bankName?: string; last4?: string } | undefined;
  const status = String(payout.status);
  return (
    <View style={styles.card}>
      <View style={styles.avatar}><Text style={styles.initials}>{getInitials(org?.firstName, org?.lastName)}</Text></View>
      <View style={styles.body}>
        <Text style={styles.name}>{profile?.businessName || `${org?.firstName} ${org?.lastName}`}</Text>
        <Text style={styles.period}>{String(payout.period || 'Payout period')}</Text>
        <Text style={styles.line}>Gross {formatINR(Number(payout.grossRevenue || 0))}</Text>
        <Text style={styles.comm}>Commission -{formatINR(Number(payout.platformCommission || 0))}</Text>
        <Text style={styles.net}>Net {formatINR(Number(payout.netPayout || 0))}</Text>
        <Text style={styles.bank}>{bank?.bankName} ···· {bank?.last4}</Text>
      </View>
      <View style={styles.right}>
        <StatusBadge status={status} />
        {status === 'upcoming' && onProcess && <TouchableOpacity style={styles.process} onPress={onProcess}><Text style={styles.processText}>Mark Processing</Text></TouchableOpacity>}
        {status === 'processing' && onMarkPaid && <TouchableOpacity style={styles.paid} onPress={onMarkPaid}><Text style={styles.paidText}>Mark as Paid</Text></TouchableOpacity>}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: { flexDirection: 'row', backgroundColor: Colors.surface, borderRadius: 16, padding: 14, marginBottom: 10, borderWidth: 1, borderColor: Colors.border, gap: 10 },
  avatar: { width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(230,81,0,0.2)', alignItems: 'center', justifyContent: 'center' },
  initials: { color: Colors.accent, fontFamily: 'Inter_700Bold' },
  body: { flex: 1 },
  name: { color: 'white', fontFamily: 'Outfit_600SemiBold', fontSize: 14 },
  period: { color: Colors.textSecondary, fontSize: 12 },
  line: { color: Colors.textSecondary, fontSize: 11, marginTop: 4 },
  comm: { color: Colors.error, fontSize: 11 },
  net: { color: Colors.accent, fontFamily: 'Outfit_700Bold', fontSize: 15, marginTop: 4 },
  bank: { color: Colors.textMuted, fontSize: 10 },
  right: { alignItems: 'flex-end', gap: 8 },
  process: { borderWidth: 1, borderColor: Colors.warning, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8 },
  processText: { color: Colors.warning, fontSize: 11, fontFamily: 'Inter_600SemiBold' },
  paid: { backgroundColor: Colors.success, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8 },
  paidText: { color: 'white', fontSize: 11, fontFamily: 'Inter_600SemiBold' },
});
