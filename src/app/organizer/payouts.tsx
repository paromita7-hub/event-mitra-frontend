import React, { useCallback, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Modal, TextInput, ActivityIndicator, Alert } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useFocusEffect } from '@react-navigation/native';

import { Colors } from '../../constants/colors';
import { PayoutCard } from '../../components/organizer/PayoutCard';
import { getOrganizerAccount, getOrganizerPayouts, organizerMappers, updateOrganizerBankAccount } from '../../services/organizerApi';

import { useResponsive } from '../../hooks/useResponsive';
import { useOrganizerStackScrollPadding } from '../../hooks/useOrganizerTabBarInsets';
import { ResponsiveContainer } from '../../components/ResponsiveContainer';

export default function PayoutsScreen() {
  const insets = useSafeAreaInsets();
  const scrollPaddingBottom = useOrganizerStackScrollPadding(32);
  const router = useRouter();
  const { isLarge } = useResponsive();
  const [bankName, setBankName] = useState('');
  const [bankLast4, setBankLast4] = useState('');
  const [summary, setSummary] = useState({ totalPaid: 0, processing: 0, upcoming: 0 });
  const [payouts, setPayouts] = useState<ReturnType<typeof organizerMappers.mapPayout>[]>([]);
  const [showBankModal, setShowBankModal] = useState(false);
  const [bankDraft, setBankDraft] = useState({
    accountHolderName: '',
    bankName: '',
    ifsc: '',
    accountNumber: '',
  });
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadPayouts = useCallback(async () => {
    try {
      setError(null);
      const [payoutData, account] = await Promise.all([getOrganizerPayouts(), getOrganizerAccount()]);
      setPayouts(payoutData.payouts.map(organizerMappers.mapPayout));
      setSummary(payoutData.summary);
      setBankName(account.profile.bankAccount.bankName || 'No bank account');
      setBankLast4(account.profile.bankAccount.last4 || '----');
      setBankDraft({
        accountHolderName: account.profile.bankAccount.accountHolderName,
        bankName: account.profile.bankAccount.bankName,
        ifsc: account.profile.bankAccount.ifsc,
        accountNumber: '',
      });
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'Unable to load payouts.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      setIsLoading(true);
      void loadPayouts();
    }, [loadPayouts]),
  );

  const handleSaveBank = async () => {
    if (!bankDraft.accountNumber.trim()) {
      Alert.alert('Account number required', 'Enter the account number to update bank details.');
      return;
    }

    try {
      setIsSaving(true);
      await updateOrganizerBankAccount(bankDraft);
      await loadPayouts();
      setShowBankModal(false);
    } catch (saveError) {
      Alert.alert('Unable to update bank account', saveError instanceof Error ? saveError.message : 'Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <ResponsiveContainer>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Feather name="arrow-left" size={24} color="white" />
          </TouchableOpacity>
          <Text style={styles.title}>Payouts & Earnings</Text>
        </View>
      </ResponsiveContainer>

      <ScrollView 
        showsVerticalScrollIndicator={false} 
        contentContainerStyle={{ paddingBottom: scrollPaddingBottom }}
      >
        <ResponsiveContainer>
          {isLoading ? (
            <View style={styles.stateWrapper}>
              <ActivityIndicator color={Colors.accent} />
              <Text style={styles.stateText}>Loading payouts...</Text>
            </View>
          ) : error ? (
            <View style={styles.stateWrapper}>
              <Text style={styles.stateText}>{error}</Text>
            </View>
          ) : (
            <>
          <View style={isLarge ? styles.desktopRow : {}}>
            <View style={isLarge ? { flex: 1.5 } : {}}>
              {/* Bank Card */}
              <View style={styles.section}>
                <View style={styles.bankCard}>
                  <View style={styles.bankIcon}>
                    <Feather name="home" size={24} color={Colors.accent} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.bankName}>{bankName}</Text>
                    <Text style={styles.bankNo}>···· {bankLast4}</Text>
                    <View style={styles.primaryRow}>
                      <Text style={styles.primaryText}>Primary Account</Text>
                    </View>
                  </View>
                  <TouchableOpacity onPress={() => setShowBankModal(true)}>
                    <Text style={styles.changeLink}>Change</Text>
                  </TouchableOpacity>
                </View>
              </View>

              {/* Summary Row */}
              <View style={styles.summaryRow}>
                <View style={[styles.summaryPill, { borderColor: Colors.success }]}>
                  <Text style={styles.summaryVal}>₹{summary.totalPaid.toLocaleString('en-IN')}</Text>
                  <Text style={styles.summaryLabel}>Total Paid</Text>
                </View>
                <View style={[styles.summaryPill, { borderColor: Colors.warning }]}>
                  <Text style={styles.summaryVal}>₹{summary.processing.toLocaleString('en-IN')}</Text>
                  <Text style={styles.summaryLabel}>Processing</Text>
                </View>
                <View style={[styles.summaryPill, { borderColor: Colors.accentBlue }]}>
                  <Text style={styles.summaryVal}>₹{summary.upcoming.toLocaleString('en-IN')}</Text>
                  <Text style={styles.summaryLabel}>Upcoming</Text>
                </View>
              </View>

              {/* Payout History */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Payout History</Text>
                <View style={isLarge ? styles.gridContainer : {}}>
                  {payouts.map(payout => (
                    <View key={payout.id} style={isLarge ? styles.gridItem : {}}>
                      <PayoutCard 
                        payout={payout} 
                        onDownloadInvoice={() => Alert.alert('Invoice export', 'Invoice download is not available yet in the mobile client.')}
                      />
                    </View>
                  ))}
                </View>
              </View>
            </View>

            <View style={isLarge ? { flex: 1, marginLeft: 24 } : {}}>
               {/* Note */}
              <View style={[styles.noteCard, { marginHorizontal: 0, marginBottom: 24 }]}>
                <Feather name="info" size={16} color={Colors.textMuted} />
                <Text style={styles.noteText}>
                  Payouts are processed 3 business days after event completion. 12% platform commission applies to all bookings.
                </Text>
              </View>

              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Tax Documents</Text>
                <TouchableOpacity style={styles.documentAction}>
                  <Feather name="file-text" size={20} color={Colors.textSecondary} />
                  <Text style={styles.documentText}>FY 2025-26 Tax Summary</Text>
                  <Feather name="download" size={18} color={Colors.accent} />
                </TouchableOpacity>
              </View>
            </View>
          </View>
            </>
          )}
        </ResponsiveContainer>
      </ScrollView>

      <Modal visible={showBankModal} transparent animationType="slide" onRequestClose={() => setShowBankModal(false)}>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalCard, { paddingBottom: insets.bottom + 20 }]}>
            <Text style={styles.modalTitle}>Update bank account</Text>
            <TextInput style={styles.input} value={bankDraft.accountHolderName} onChangeText={(value) => setBankDraft((current) => ({ ...current, accountHolderName: value }))} placeholder="Account holder name" placeholderTextColor={Colors.textMuted} />
            <TextInput style={styles.input} value={bankDraft.bankName} onChangeText={(value) => setBankDraft((current) => ({ ...current, bankName: value }))} placeholder="Bank name" placeholderTextColor={Colors.textMuted} />
            <TextInput style={styles.input} value={bankDraft.ifsc} onChangeText={(value) => setBankDraft((current) => ({ ...current, ifsc: value.toUpperCase() }))} placeholder="IFSC" placeholderTextColor={Colors.textMuted} autoCapitalize="characters" />
            <TextInput style={styles.input} value={bankDraft.accountNumber} onChangeText={(value) => setBankDraft((current) => ({ ...current, accountNumber: value }))} placeholder="Account number" placeholderTextColor={Colors.textMuted} keyboardType="number-pad" />
            <View style={styles.modalButtons}>
              <TouchableOpacity style={[styles.modalBtn, styles.modalBtnMuted]} onPress={() => setShowBankModal(false)}>
                <Text style={styles.modalBtnMutedText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.modalBtn, styles.modalBtnPrimary]} onPress={() => void handleSaveBank()}>
                <Text style={styles.modalBtnPrimaryText}>{isSaving ? 'Saving...' : 'Save'}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}


const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.bg,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    gap: 16,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    color: 'white',
    fontSize: 20,
    fontFamily: 'Outfit_700Bold',
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    color: 'white',
    fontSize: 18,
    fontFamily: 'Outfit_700Bold',
    marginBottom: 16,
  },
  bankCard: {
    backgroundColor: Colors.surface,
    borderRadius: 20,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    borderWidth: 1,
    borderColor: 'rgba(230, 81, 0, 0.2)',
  },
  bankIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(230, 81, 0, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  bankName: {
    color: 'white',
    fontSize: 16,
    fontFamily: 'Inter_600SemiBold',
  },
  bankNo: {
    color: Colors.textSecondary,
    fontSize: 14,
    marginTop: 2,
  },
  primaryRow: {
    marginTop: 6,
    backgroundColor: 'rgba(91, 141, 239, 0.1)',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
    alignSelf: 'flex-start',
  },
  primaryText: {
    color: Colors.accentBlue,
    fontSize: 10,
    fontFamily: 'Inter_600SemiBold',
  },
  changeLink: {
    color: Colors.accent,
    fontSize: 14,
    fontFamily: 'Inter_600SemiBold',
  },
  summaryRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 32,
  },
  summaryPill: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 12,
    borderWidth: 1,
    alignItems: 'center',
  },
  summaryVal: {
    color: 'white',
    fontSize: 15,
    fontFamily: 'Outfit_700Bold',
  },
  summaryLabel: {
    color: Colors.textSecondary,
    fontSize: 10,
    marginTop: 4,
    fontFamily: 'Inter_500Medium',
  },
  noteCard: {
    flexDirection: 'row',
    backgroundColor: Colors.surface,
    padding: 16,
    borderRadius: 16,
    gap: 12,
  },
  noteText: {
    flex: 1,
    color: Colors.textMuted,
    fontSize: 13,
    lineHeight: 18,
  },
  desktopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  gridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  gridItem: {
    width: '100%',
  },
  documentAction: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    padding: 16,
    borderRadius: 16,
    gap: 12,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  documentText: {
    flex: 1,
    color: 'white',
    fontSize: 14,
    fontFamily: 'Inter_500Medium',
  },
  stateWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  stateText: {
    color: Colors.textSecondary,
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
    textAlign: 'center',
    marginTop: 12,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.7)',
  },
  modalCard: {
    backgroundColor: Colors.surfaceHigh,
    padding: 20,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
  },
  modalTitle: {
    color: 'white',
    fontSize: 20,
    fontFamily: 'Outfit_700Bold',
    marginBottom: 16,
  },
  input: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: 'white',
    marginBottom: 12,
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
  },
  modalBtn: {
    flex: 1,
    height: 50,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalBtnMuted: {
    borderWidth: 1,
    borderColor: Colors.border,
  },
  modalBtnPrimary: {
    backgroundColor: Colors.accent,
  },
  modalBtnMutedText: {
    color: Colors.textSecondary,
    fontSize: 15,
    fontFamily: 'Inter_600SemiBold',
  },
  modalBtnPrimaryText: {
    color: 'white',
    fontSize: 15,
    fontFamily: 'Inter_700Bold',
  },
});
