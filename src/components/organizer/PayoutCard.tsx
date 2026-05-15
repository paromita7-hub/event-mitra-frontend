import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { Colors } from '../../constants/colors';
import { Payout } from '../../constants/organizerDummyData';
import { StatusBadge } from './StatusBadge';

interface PayoutCardProps {
  payout: Payout;
  onDownloadInvoice?: (id: string) => void;
}

export const PayoutCard: React.FC<PayoutCardProps> = ({ 
  payout, onDownloadInvoice 
}) => {
  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View>
          <Text style={styles.period}>{payout.period}</Text>
          <Text style={styles.date}>Expected/Paid on {new Date(payout.payoutDate).toLocaleDateString()}</Text>
        </View>
        <StatusBadge status={payout.status} size="sm" />
      </View>

      <View style={styles.summary}>
        <View style={styles.row}>
          <Text style={styles.label}>Gross Revenue</Text>
          <Text style={styles.value}>₹{payout.grossRevenue.toLocaleString()}</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>Commission (12%)</Text>
          <Text style={[styles.value, { color: Colors.error }]}>-₹{payout.platformCommission.toLocaleString()}</Text>
        </View>
        <View style={[styles.row, styles.totalRow]}>
          <Text style={styles.totalLabel}>Net Payout</Text>
          <Text style={styles.totalValue}>₹{payout.netPayout.toLocaleString()}</Text>
        </View>
      </View>

      <View style={styles.footer}>
        <View style={styles.bankInfo}>
          <Feather name="credit-card" size={14} color={Colors.textMuted} />
          <Text style={styles.bankText}>Bank ···· {payout.bankLast4}</Text>
        </View>
        {payout.status === 'Paid' && (
          <TouchableOpacity 
            style={styles.downloadLink} 
            onPress={() => onDownloadInvoice?.(payout.id)}
          >
            <Feather name="download" size={16} color={Colors.accent} />
            <Text style={styles.downloadText}>Invoice</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.surface,
    borderRadius: 20,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 20,
  },
  period: {
    color: 'white',
    fontSize: 16,
    fontFamily: 'Outfit_600SemiBold',
  },
  date: {
    color: Colors.textSecondary,
    fontSize: 12,
    marginTop: 2,
  },
  summary: {
    backgroundColor: 'rgba(255,255,255,0.02)',
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  label: {
    color: Colors.textSecondary,
    fontSize: 13,
  },
  value: {
    color: 'white',
    fontSize: 13,
    fontFamily: 'Inter_600SemiBold',
  },
  totalRow: {
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    marginBottom: 0,
  },
  totalLabel: {
    color: 'white',
    fontSize: 14,
    fontFamily: 'Inter_600SemiBold',
  },
  totalValue: {
    color: Colors.accent,
    fontSize: 18,
    fontFamily: 'Outfit_700Bold',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  bankInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  bankText: {
    color: Colors.textMuted,
    fontSize: 12,
  },
  downloadLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  downloadText: {
    color: Colors.accent,
    fontSize: 13,
    fontFamily: 'Inter_600SemiBold',
  },
});
