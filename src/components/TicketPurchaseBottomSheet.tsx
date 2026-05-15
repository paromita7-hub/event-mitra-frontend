import React from 'react';
import { Modal, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { Colors } from '../constants/colors';
import { formatCurrency } from '../utils/format';
import { AuthButton } from './auth/AuthButton';

type PurchaseLine = {
  name: string;
  quantity: number;
  subtotal: number;
};

type TicketPurchaseBottomSheetProps = {
  visible: boolean;
  items: PurchaseLine[];
  total: number;
  loading: boolean;
  onClose: () => void;
  onConfirm: () => void;
};

export const TicketPurchaseBottomSheet: React.FC<TicketPurchaseBottomSheetProps> = ({
  visible,
  items,
  total,
  loading,
  onClose,
  onConfirm,
}) => (
  <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
    <View style={styles.overlay}>
      <TouchableOpacity style={StyleSheet.absoluteFill} activeOpacity={1} onPress={onClose} />
      <View style={styles.sheet}>
        <View style={styles.handle} />
        <Text style={styles.title}>Confirm Purchase</Text>
        {items.map((item) => (
          <View key={item.name} style={styles.row}>
            <Text style={styles.label}>{item.name} x {item.quantity}</Text>
            <Text style={styles.value}>{formatCurrency(item.subtotal)}</Text>
          </View>
        ))}
        <View style={styles.divider} />
        <View style={styles.row}>
          <Text style={styles.totalLabel}>Total</Text>
          <Text style={styles.totalValue}>{formatCurrency(total)}</Text>
        </View>
        <View style={styles.noteRow}>
          <Feather name="lock" size={14} color={Colors.textSecondary} />
          <Text style={styles.noteText}>Secure payment via EventMitra</Text>
        </View>
        <AuthButton label="Confirm Purchase" onPress={onConfirm} loading={loading} />
      </View>
    </View>
  </Modal>
);

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.45)',
  },
  sheet: {
    backgroundColor: Colors.surface,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 20,
    paddingTop: 14,
    paddingBottom: 20,
  },
  handle: {
    width: 48,
    height: 5,
    borderRadius: 10,
    backgroundColor: Colors.border,
    alignSelf: 'center',
    marginBottom: 18,
  },
  title: {
    color: Colors.textPrimary,
    fontFamily: 'Outfit_700Bold',
    fontSize: 24,
    marginBottom: 18,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  label: {
    color: Colors.textSecondary,
    fontFamily: 'Inter_500Medium',
    fontSize: 14,
  },
  value: {
    color: Colors.textPrimary,
    fontFamily: 'Inter_600SemiBold',
    fontSize: 14,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.border,
    marginVertical: 12,
  },
  totalLabel: {
    color: Colors.textPrimary,
    fontFamily: 'Inter_700Bold',
    fontSize: 16,
  },
  totalValue: {
    color: Colors.accent,
    fontFamily: 'Outfit_700Bold',
    fontSize: 20,
  },
  noteRow: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
    marginVertical: 16,
  },
  noteText: {
    color: Colors.textSecondary,
    fontFamily: 'Inter_400Regular',
    fontSize: 13,
  },
});
