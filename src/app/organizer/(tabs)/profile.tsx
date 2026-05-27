import React, { useCallback, useMemo, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, useWindowDimensions, Modal, Dimensions, TextInput, ActivityIndicator, Alert } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useFocusEffect } from '@react-navigation/native';
import Animated, { FadeIn, FadeOut, SlideInDown, SlideOutDown } from 'react-native-reanimated';

import { Colors } from '../../../constants/colors';
import { useAuth } from '../../../constants/authStore';
import { AuthButton } from '../../../components/auth/AuthButton';
import { useResponsive } from '../../../hooks/useResponsive';
import { useOrganizerTabBarInsets } from '../../../hooks/useOrganizerTabBarInsets';
import { ResponsiveContainer } from '../../../components/ResponsiveContainer';
import {
  getOrganizerAccount,
  updateOrganizerAccount,
  updateOrganizerBankAccount,
  updateOrganizerPreferences,
  type OrganizerAccount,
} from '../../../services/organizerApi';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

const SettingsItem = ({ icon, label, value, color = 'white', onPress }: any) => (
  <TouchableOpacity style={styles.settingsItem} onPress={onPress}>
    <View style={styles.settingsLeft}>
      <View style={styles.settingsIcon}>
        <Feather name={icon} size={20} color={label === 'Sign Out' ? Colors.error : Colors.textSecondary} />
      </View>
      <Text style={[styles.settingsLabel, label === 'Sign Out' && { color: Colors.error }]}>{label}</Text>
    </View>
    <View style={styles.settingsRight}>
      {value && <Text style={styles.settingsValue}>{value}</Text>}
      <Feather name="chevron-right" size={18} color={Colors.textMuted} />
    </View>
  </TouchableOpacity>
);

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const { scrollPaddingBottom } = useOrganizerTabBarInsets();
  const router = useRouter();
  const { user, logout } = useAuth();
  const { width: SCREEN_WIDTH } = useWindowDimensions();
  const { isLarge, isMedium } = useResponsive();
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [showBusinessModal, setShowBusinessModal] = useState(false);
  const [showBankModal, setShowBankModal] = useState(false);
  const [account, setAccount] = useState<OrganizerAccount | null>(null);
  const [draft, setDraft] = useState({
    firstName: '',
    lastName: '',
    phone: '',
    city: '',
    profileImage: '',
    businessName: '',
    businessDescription: '',
    specialties: '',
    yearsOfExperience: '',
    address: '',
  });
  const [bankDraft, setBankDraft] = useState({
    accountNumber: '',
    ifsc: '',
    bankName: '',
    accountHolderName: '',
  });
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadProfile = useCallback(async () => {
    try {
      setError(null);
      const data = await getOrganizerAccount();
      setAccount(data);
      setDraft({
        firstName: data.user.firstName,
        lastName: data.user.lastName,
        phone: data.user.phone,
        city: data.profile.city || data.user.city,
        profileImage: data.user.profileImage,
        businessName: data.profile.businessName,
        businessDescription: data.profile.businessDescription,
        specialties: data.profile.specialties.join(', '),
        yearsOfExperience: data.profile.yearsOfExperience,
        address: data.profile.address,
      });
      setBankDraft({
        accountNumber: '',
        ifsc: data.profile.bankAccount.ifsc,
        bankName: data.profile.bankAccount.bankName,
        accountHolderName: data.profile.bankAccount.accountHolderName,
      });
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'Unable to load profile.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      setIsLoading(true);
      void loadProfile();
    }, [loadProfile]),
  );
  
  const handleLogout = () => {
    setShowLogoutConfirm(false);
    logout();
    router.replace('/auth/welcome' as any);
  };

  const yearsLabel = useMemo(() => {
    if (!account?.profile.joinedAt) return account?.profile.yearsOfExperience || '--';
    const joinedYear = new Date(account.profile.joinedAt).getFullYear();
    return `${Math.max(new Date().getFullYear() - joinedYear, 0)} yrs`;
  }, [account]);

  const handleSaveBusiness = async () => {
    try {
      setIsSaving(true);
      const updated = await updateOrganizerAccount({
        ...draft,
        specialties: draft.specialties.split(',').map((item) => item.trim()).filter(Boolean),
      });
      setAccount(updated);
      setShowBusinessModal(false);
    } catch (saveError) {
      Alert.alert('Unable to save details', saveError instanceof Error ? saveError.message : 'Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleSaveBank = async () => {
    if (!bankDraft.accountNumber.trim()) {
      Alert.alert('Account number required', 'Enter the bank account number to save bank details.');
      return;
    }

    try {
      setIsSaving(true);
      await updateOrganizerBankAccount(bankDraft);
      await loadProfile();
      setShowBankModal(false);
    } catch (saveError) {
      Alert.alert('Unable to update bank account', saveError instanceof Error ? saveError.message : 'Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  const toggleNotifications = async () => {
    if (!account) return;

    const nextValue = !account.preferences.notifications;
    try {
      await updateOrganizerPreferences({
        ...account.preferences,
        notifications: nextValue,
      });
      setAccount({
        ...account,
        preferences: {
          ...account.preferences,
          notifications: nextValue,
        },
      });
    } catch (toggleError) {
      Alert.alert(
        'Unable to update preference',
        toggleError instanceof Error ? toggleError.message : 'Please try again.',
      );
    }
  };

  const tileWidth = isLarge 
    ? 200 
    : isMedium 
      ? 160 
      : Math.max((SCREEN_WIDTH - 52) / 4, 75); 

  return (
    <View style={[styles.container, { paddingTop: insets.top + 20 }]}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: scrollPaddingBottom }}>
        <ResponsiveContainer>
          {/* Profile Header */}
          <View style={styles.header}>
            <View style={[styles.avatar, { backgroundColor: Colors.accent }]}>
              <Text style={styles.avatarText}>
                {account?.profile.businessName?.[0] || user?.avatar || 'A'}
              </Text>
            </View>
            <View style={styles.userInfo}>
              <Text style={styles.userName} numberOfLines={1}>{account?.profile.businessName || user?.businessName || 'Your Business'}</Text>
              <View style={styles.verifiedRow}>
                <Text style={styles.userEmail} numberOfLines={1}>Hi {account?.user.firstName || user?.firstName || 'Partner'}</Text>
                {account?.profile.isVerified ? (
                  <>
                    <View style={styles.verifiedBadge}>
                      <Feather name="check" size={10} color="white" />
                    </View>
                    <Text style={styles.verifiedText}>Verified</Text>
                  </>
                ) : null}
              </View>
              <View style={styles.statsRow}>
                <Text style={styles.statText}>
                  ⭐ {(account?.profile.rating || 0).toFixed(1)} · {account?.profile.reviewCount || 0} reviews · {yearsLabel}
                </Text>
              </View>
            </View>
          </View>

          {isLoading ? (
            <View style={styles.loadingCard}>
              <ActivityIndicator color={Colors.accent} />
              <Text style={styles.loadingText}>Loading organizer profile...</Text>
            </View>
          ) : error ? (
            <View style={styles.loadingCard}>
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : null}

          {/* Quick Links */}
          <View style={[styles.quickLinks, (isLarge || isMedium) && { justifyContent: 'flex-start', gap: 20 }]}>
            {[
              { icon: 'dollar-sign', label: 'Payouts', route: '/organizer/payouts' },
              { icon: 'bell', label: 'Alerts', route: '/organizer/notifications' },
              { icon: 'message-square', label: 'Enquiries', route: '/organizer/enquiries' },
              { icon: 'star', label: 'Reviews', route: '/organizer/reviews' },
            ].map((link) => (
              <TouchableOpacity 
                key={link.label} 
                style={[styles.linkTile, { width: tileWidth }]}
                onPress={() => router.push(link.route as any)}
              >
                <View style={styles.linkIcon}>
                  <Feather name={link.icon as any} size={20} color={Colors.accent} />
                </View>
                <Text style={styles.linkLabel}>{link.label}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <View style={isLarge ? styles.desktopGrid : {}}>
            <View style={isLarge ? { flex: 1 } : {}}>
              {/* Business Settings */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Business Settings</Text>
                <View style={styles.sectionCard}>
                  <SettingsItem icon="briefcase" label="Business Details" value={account?.profile.city} onPress={() => setShowBusinessModal(true)} />
                  <SettingsItem
                    icon="credit-card"
                    label="Bank Account"
                    value={account?.profile.bankAccount.last4 ? `${account?.profile.bankAccount.bankName || 'Bank'} ···· ${account.profile.bankAccount.last4}` : 'Add account'}
                    onPress={() => setShowBankModal(true)}
                  />
                  <SettingsItem
                    icon="tag"
                    label="Pricing Preferences"
                    value={`${account?.profile.commissionRate || 12}% commission`}
                    onPress={() => Alert.alert('Pricing overview', 'Commission rate is managed by the platform and shown here for reference.')}
                  />
                  <SettingsItem
                    icon="bell"
                    label="Notification Preferences"
                    value={account?.preferences.notifications ? 'Enabled' : 'Muted'}
                    onPress={toggleNotifications}
                  />
                  <SettingsItem icon="calendar" label="Availability Settings" onPress={() => router.push('/organizer/listings' as any)} />
                </View>
              </View>
            </View>

            <View style={isLarge ? { flex: 1, marginLeft: 24 } : {}}>
              {/* Platform Section */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Platform</Text>
                <View style={styles.sectionCard}>
                  <SettingsItem icon="award" label="Subscription Plan" value={account?.profile.subscriptionPlan || 'Verified Partner'} />
                  <SettingsItem icon="percent" label="Commission Rate" value={`${account?.profile.commissionRate || 12}%`} />
                  <SettingsItem
                    icon="file-text"
                    label="Documents & KYC"
                    value={account?.profile.isKYCApproved ? 'Verified' : account?.profile.isKYCSubmitted ? 'Pending' : 'Not submitted'}
                  />
                </View>
              </View>

              {/* Support Section */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Support</Text>
                <View style={styles.sectionCard}>
                  <SettingsItem icon="info" label="About EventMitra" onPress={() => Alert.alert('About EventMitra', 'Organizer tools are now powered by live backend data for listings, bookings, reviews, analytics, payouts, and profile management.')} />
                  <SettingsItem icon="help-circle" label="Partner Help Center" onPress={() => Alert.alert('Partner Help Center', 'Use Notifications, Enquiries, Reviews, and Payouts for day-to-day actions.')} />
                  <SettingsItem icon="shield" label="Privacy Policy" onPress={() => Alert.alert('Privacy Policy', 'Customer and payout data are visible only to authenticated organizer accounts.')} />
                </View>
              </View>
            </View>
          </View>

          {/* Sign Out */}
          <View style={styles.signOutWrapper}>
            <TouchableOpacity style={styles.signOutBtn} onPress={() => setShowLogoutConfirm(true)}>
              <Text style={styles.signOutText}>Sign Out</Text>
            </TouchableOpacity>
          </View>
          
          <Text style={styles.versionText}>Partner app v1.0.0 (32)</Text>
        </ResponsiveContainer>
      </ScrollView>

      {/* Logout Confirmation Bottom Sheet */}
      <Modal
        visible={showLogoutConfirm}
        transparent
        animationType="none"
        onRequestClose={() => setShowLogoutConfirm(false)}
      >
        <View style={styles.modalOverlay}>
          <Animated.View entering={FadeIn} exiting={FadeOut} style={StyleSheet.absoluteFill}>
            <TouchableOpacity style={StyleSheet.absoluteFill} activeOpacity={1} onPress={() => setShowLogoutConfirm(false)} />
          </Animated.View>
          
          <Animated.View entering={SlideInDown.springify()} exiting={SlideOutDown} style={[styles.sheet, { paddingBottom: insets.bottom + 20 }]}>
            <View style={styles.sheetHandle} />
            <Text style={styles.sheetTitle}>Sign Out?</Text>
            <Text style={styles.sheetSubtitle}>Are you sure you want to sign out of your partner account?</Text>
            
            <View style={styles.sheetButtons}>
              <AuthButton label="Cancel" variant="secondary" onPress={() => setShowLogoutConfirm(false)} style={styles.sheetBtn} />
              <AuthButton label="Sign Out" onPress={handleLogout} style={[styles.sheetBtn, { backgroundColor: Colors.error }]} />
            </View>
          </Animated.View>
        </View>
      </Modal>

      <Modal visible={showBusinessModal} transparent animationType="slide" onRequestClose={() => setShowBusinessModal(false)}>
        <View style={styles.modalOverlay}>
          <View style={[styles.sheet, styles.formSheet, { paddingBottom: insets.bottom + 20 }]}>
            <View style={styles.sheetHandle} />
            <Text style={styles.sheetTitle}>Business Details</Text>
            <TextInput style={styles.input} value={draft.businessName} onChangeText={(value) => setDraft((current) => ({ ...current, businessName: value }))} placeholder="Business name" placeholderTextColor={Colors.textMuted} />
            <TextInput style={styles.input} value={draft.firstName} onChangeText={(value) => setDraft((current) => ({ ...current, firstName: value }))} placeholder="First name" placeholderTextColor={Colors.textMuted} />
            <TextInput style={styles.input} value={draft.lastName} onChangeText={(value) => setDraft((current) => ({ ...current, lastName: value }))} placeholder="Last name" placeholderTextColor={Colors.textMuted} />
            <TextInput style={styles.input} value={draft.phone} onChangeText={(value) => setDraft((current) => ({ ...current, phone: value }))} placeholder="Phone" placeholderTextColor={Colors.textMuted} />
            <TextInput style={styles.input} value={draft.city} onChangeText={(value) => setDraft((current) => ({ ...current, city: value }))} placeholder="City" placeholderTextColor={Colors.textMuted} />
            <TextInput style={styles.input} value={draft.yearsOfExperience} onChangeText={(value) => setDraft((current) => ({ ...current, yearsOfExperience: value }))} placeholder="Years of experience" placeholderTextColor={Colors.textMuted} />
            <TextInput style={styles.input} value={draft.specialties} onChangeText={(value) => setDraft((current) => ({ ...current, specialties: value }))} placeholder="Specialties, comma separated" placeholderTextColor={Colors.textMuted} />
            <TextInput style={[styles.input, styles.textarea]} value={draft.businessDescription} onChangeText={(value) => setDraft((current) => ({ ...current, businessDescription: value }))} placeholder="Business description" placeholderTextColor={Colors.textMuted} multiline />
            <TextInput style={[styles.input, styles.textarea]} value={draft.address} onChangeText={(value) => setDraft((current) => ({ ...current, address: value }))} placeholder="Business address" placeholderTextColor={Colors.textMuted} multiline />
            <View style={styles.sheetButtons}>
              <AuthButton label="Close" variant="secondary" onPress={() => setShowBusinessModal(false)} style={styles.sheetBtn} />
              <AuthButton label={isSaving ? 'Saving...' : 'Save'} onPress={handleSaveBusiness} style={styles.sheetBtn} />
            </View>
          </View>
        </View>
      </Modal>

      <Modal visible={showBankModal} transparent animationType="slide" onRequestClose={() => setShowBankModal(false)}>
        <View style={styles.modalOverlay}>
          <View style={[styles.sheet, styles.formSheet, { paddingBottom: insets.bottom + 20 }]}>
            <View style={styles.sheetHandle} />
            <Text style={styles.sheetTitle}>Bank Account</Text>
            <TextInput style={styles.input} value={bankDraft.accountHolderName} onChangeText={(value) => setBankDraft((current) => ({ ...current, accountHolderName: value }))} placeholder="Account holder name" placeholderTextColor={Colors.textMuted} />
            <TextInput style={styles.input} value={bankDraft.bankName} onChangeText={(value) => setBankDraft((current) => ({ ...current, bankName: value }))} placeholder="Bank name" placeholderTextColor={Colors.textMuted} />
            <TextInput style={styles.input} value={bankDraft.ifsc} onChangeText={(value) => setBankDraft((current) => ({ ...current, ifsc: value.toUpperCase() }))} placeholder="IFSC" placeholderTextColor={Colors.textMuted} autoCapitalize="characters" />
            <TextInput style={styles.input} value={bankDraft.accountNumber} onChangeText={(value) => setBankDraft((current) => ({ ...current, accountNumber: value }))} placeholder="Account number" placeholderTextColor={Colors.textMuted} keyboardType="number-pad" />
            <View style={styles.sheetButtons}>
              <AuthButton label="Close" variant="secondary" onPress={() => setShowBankModal(false)} style={styles.sheetBtn} />
              <AuthButton label={isSaving ? 'Saving...' : 'Save'} onPress={handleSaveBank} style={styles.sheetBtn} />
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },
  header: { flexDirection: 'row', alignItems: 'center', marginBottom: 32 },
  avatar: { width: 72, height: 72, borderRadius: 36, justifyContent: 'center', alignItems: 'center' },
  avatarText: { color: 'white', fontSize: 24, fontFamily: 'Outfit_700Bold' },
  userInfo: { flex: 1, marginLeft: 16 },
  userName: { color: 'white', fontSize: 20, fontFamily: 'Outfit_700Bold' },
  userEmail: { color: Colors.textSecondary, fontSize: 14, fontFamily: 'Inter_500Medium' },
  verifiedRow: { flexDirection: 'row', alignItems: 'center', marginTop: 4, gap: 6 },
  verifiedBadge: { width: 14, height: 14, borderRadius: 7, backgroundColor: Colors.accentBlue, justifyContent: 'center', alignItems: 'center' },
  verifiedText: { color: Colors.accentBlue, fontSize: 12, fontFamily: 'Inter_600SemiBold' },
  statsRow: { marginTop: 4 },
  statText: { color: Colors.textMuted, fontSize: 12 },
  loadingCard: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 16,
    marginBottom: 24,
    alignItems: 'center',
    gap: 12,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  loadingText: {
    color: Colors.textSecondary,
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
    textAlign: 'center',
  },
  errorText: {
    color: Colors.error,
    fontSize: 14,
    fontFamily: 'Inter_500Medium',
    textAlign: 'center',
  },
  quickLinks: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 32 },
  linkTile: { backgroundColor: Colors.surface, padding: 12, borderRadius: 16, alignItems: 'center', borderWidth: 1, borderColor: Colors.border },
  linkIcon: { width: 40, height: 40, borderRadius: 12, backgroundColor: 'rgba(230, 81, 0, 0.1)', justifyContent: 'center', alignItems: 'center', marginBottom: 8 },
  linkLabel: { color: Colors.textSecondary, fontSize: 10, fontFamily: 'Inter_600SemiBold' },
  section: { marginBottom: 32 },
  sectionTitle: { color: 'white', fontSize: 18, fontFamily: 'Outfit_700Bold', marginBottom: 16 },
  sectionCard: { backgroundColor: Colors.surface, borderRadius: 16, overflow: 'hidden', borderWidth: 1, borderColor: Colors.border },
  settingsItem: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.05)' },
  settingsLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  settingsIcon: { width: 24, height: 24, justifyContent: 'center', alignItems: 'center' },
  settingsLabel: { color: 'white', fontSize: 15, fontFamily: 'Inter_500Medium' },
  settingsRight: { flexDirection: 'row', alignItems: 'center' },
  settingsValue: { color: Colors.textSecondary, fontSize: 14, fontFamily: 'Inter_400Regular', marginRight: 10 },
  signOutWrapper: { marginTop: 8 },
  signOutBtn: { borderWidth: 1, borderColor: Colors.error, borderRadius: 100, paddingVertical: 14, alignItems: 'center' },
  signOutText: { color: Colors.error, fontSize: 16, fontFamily: 'Inter_600SemiBold' },
  versionText: { color: Colors.textMuted, fontSize: 12, fontFamily: 'Inter_400Regular', textAlign: 'center', marginTop: 24 },
  desktopGrid: { flexDirection: 'row', alignItems: 'flex-start' },
  modalOverlay: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.7)' },
  sheet: { backgroundColor: Colors.surfaceHigh, borderTopLeftRadius: 32, borderTopRightRadius: 32, padding: 24, alignItems: 'center' },
  formSheet: {
    alignItems: 'stretch',
    maxHeight: SCREEN_HEIGHT * 0.9,
  },
  sheetHandle: { width: 40, height: 4, backgroundColor: Colors.border, borderRadius: 2, marginBottom: 20 },
  sheetTitle: { fontFamily: 'Outfit_600SemiBold', fontSize: 20, color: 'white', marginBottom: 12 },
  sheetSubtitle: { fontFamily: 'Inter_400Regular', fontSize: 15, color: Colors.textSecondary, textAlign: 'center', marginBottom: 32 },
  input: {
    backgroundColor: Colors.surface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Colors.border,
    color: 'white',
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginBottom: 12,
  },
  textarea: {
    minHeight: 88,
    textAlignVertical: 'top',
  },
  sheetButtons: { flexDirection: 'row', gap: 12, width: '100%' },
  sheetBtn: { flex: 1 },
});
