import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Image, TouchableOpacity, Modal, Linking } from 'react-native';
import { Feather, MaterialIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import Animated, { FadeIn, FadeOut, SlideInDown, SlideOutDown } from 'react-native-reanimated';

import { Colors } from '../../constants/colors';
import { useAuth } from '../../constants/authStore';
import { AuthButton } from '../../components/auth/AuthButton';
import { userService } from '../../services/userService';
import { logoutUser } from '../../services/authService';
import { useWishlist } from '../../contexts/WishlistContext';
import { useNotificationContext } from '../../contexts/NotificationContext';
import { useToast } from '../../contexts/ToastContext';
import { getInitials } from '../../utils/format';

const SettingsItem = ({
  icon,
  label,
  value,
  onPress,
}: {
  icon: keyof typeof Feather.glyphMap;
  label: string;
  value?: string;
  onPress?: () => void;
}) => (
  <TouchableOpacity style={styles.settingsItem} onPress={onPress}>
    <View style={styles.settingsLeft}>
      <View style={styles.settingsIcon}>
        <Feather name={icon} size={20} color={Colors.textSecondary} />
      </View>
      <Text style={styles.settingsLabel}>{label}</Text>
    </View>
    <View style={styles.settingsRight}>
      {value ? <Text style={styles.settingsValue}>{value}</Text> : null}
      <Feather name="chevron-right" size={18} color={Colors.textMuted} />
    </View>
  </TouchableOpacity>
);

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { user, logout, refreshToken, updateUser } = useAuth();
  const { clear: clearWishlist } = useWishlist();
  const { clearAll: clearNotifications } = useNotificationContext();
  const { showToast } = useToast();
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [promoCount, setPromoCount] = useState(0);

  const refreshProfile = useCallback(async () => {
    try {
      const freshUser = await userService.getMe();
      updateUser({
        id: freshUser.id,
        role: freshUser.role,
        firstName: freshUser.firstName,
        lastName: freshUser.lastName,
        email: freshUser.email,
        phone: freshUser.phone,
        city: freshUser.city,
        avatar: freshUser.profileImage || freshUser.avatar,
      });
      setPromoCount((freshUser.promos || []).filter((promo) => !promo.used).length);
    } catch {
      setPromoCount(0);
    }
  }, [updateUser]);

  useEffect(() => {
    void refreshProfile();
  }, [refreshProfile]);

  const handleLogout = useCallback(async () => {
    setShowLogoutConfirm(false);
    try {
      if (refreshToken) {
        await logoutUser(refreshToken);
      }
    } catch {
      // keep local logout resilient
    } finally {
      clearWishlist();
      clearNotifications();
      logout();
      router.replace('/auth/welcome' as any);
    }
  }, [clearNotifications, clearWishlist, logout, refreshToken, router]);

  return (
    <View style={[styles.container, { paddingTop: insets.top + 20 }]}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }}>
        <View style={styles.header}>
          {user?.avatar ? (
            <Image source={{ uri: user.avatar }} style={styles.avatarImage} />
          ) : (
            <View style={[styles.avatar, { backgroundColor: Colors.accent }]}>
              <Text style={styles.avatarText}>{getInitials(`${user?.firstName || ''} ${user?.lastName || ''}`)}</Text>
            </View>
          )}
          <View style={styles.userInfo}>
            <Text style={styles.userName}>{`${user?.firstName || ''} ${user?.lastName || ''}`.trim() || 'User'}</Text>
            <Text style={styles.userEmail}>{user?.email || 'user@example.com'}</Text>
            {user?.city ? <Text style={styles.userCity}>{user.city}</Text> : null}
          </View>
          <TouchableOpacity style={styles.editBtn} onPress={() => router.push('/profile/personal-details' as any)}>
            <Feather name="edit-2" size={20} color="white" />
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={styles.promoRow} onPress={() => router.push('/profile/promos' as any)}>
          <View style={styles.promoLeft}>
            <MaterialIcons name="local-offer" size={24} color={Colors.accent} />
            <Text style={styles.promoText}>Your promos</Text>
          </View>
          <View style={styles.promoRight}>
            <View style={styles.promoBadge}>
              <Text style={styles.promoBadgeText}>{promoCount}</Text>
            </View>
            <Feather name="chevron-right" size={20} color={Colors.textMuted} />
          </View>
        </TouchableOpacity>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Settings</Text>
          <View style={styles.sectionCard}>
            <SettingsItem icon="user" label="Personal Details" onPress={() => router.push('/profile/personal-details' as any)} />
            <SettingsItem icon="credit-card" label="Saved Cards" onPress={() => showToast('Payment integration coming soon', 'info')} />
            <SettingsItem icon="dollar-sign" label="Currency" value="₹ INR" onPress={() => showToast('Currency settings will land in the next pass', 'info')} />
            <SettingsItem icon="globe" label="Language" value="English" onPress={() => showToast('Language settings will land in the next pass', 'info')} />
            <SettingsItem icon="moon" label="Appearance" value="System" onPress={() => showToast('Appearance settings will land in the next pass', 'info')} />
            <SettingsItem icon="bell" label="Notifications" onPress={() => router.push('/notifications' as any)} />
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Support</Text>
          <View style={styles.sectionCard}>
            <SettingsItem icon="info" label="About EventMitra" onPress={() => showToast('About screen will land in the next pass', 'info')} />
            <SettingsItem icon="help-circle" label="Help Center" onPress={() => void Linking.openURL('https://eventmitra.in/help')} />
            <SettingsItem icon="shield" label="Privacy Policy" onPress={() => void Linking.openURL('https://eventmitra.in/privacy')} />
            <SettingsItem icon="file-text" label="Terms of Service" onPress={() => void Linking.openURL('https://eventmitra.in/terms')} />
          </View>
        </View>

        <View style={styles.signOutWrapper}>
          <TouchableOpacity style={styles.signOutBtn} onPress={() => setShowLogoutConfirm(true)}>
            <Text style={styles.signOutText}>Sign Out</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      <Modal
        visible={showLogoutConfirm}
        transparent
        animationType="none"
        onRequestClose={() => setShowLogoutConfirm(false)}>
        <View style={styles.modalOverlay}>
          <Animated.View entering={FadeIn} exiting={FadeOut} style={StyleSheet.absoluteFill}>
            <TouchableOpacity
              style={StyleSheet.absoluteFill}
              activeOpacity={1}
              onPress={() => setShowLogoutConfirm(false)}
            />
          </Animated.View>

          <Animated.View
            entering={SlideInDown.springify().damping(20)}
            exiting={SlideOutDown}
            style={[styles.sheet, { paddingBottom: insets.bottom + 20 }]}>
            <View style={styles.sheetHandle} />
            <Text style={styles.sheetTitle}>Sign Out?</Text>
            <Text style={styles.sheetSubtitle}>Are you sure you want to sign out of EventMitra?</Text>

            <View style={styles.sheetButtons}>
              <AuthButton label="Cancel" variant="secondary" onPress={() => setShowLogoutConfirm(false)} style={styles.sheetBtn} />
              <AuthButton label="Sign Out" onPress={() => void handleLogout()} style={[styles.sheetBtn, { backgroundColor: Colors.error }]} />
            </View>
          </Animated.View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, marginBottom: 24 },
  avatar: { width: 64, height: 64, borderRadius: 32, justifyContent: 'center', alignItems: 'center' },
  avatarImage: { width: 64, height: 64, borderRadius: 32 },
  avatarText: { color: Colors.bg, fontSize: 24, fontFamily: 'Outfit_700Bold' },
  userInfo: { flex: 1, marginLeft: 16 },
  userName: { color: 'white', fontSize: 24, fontFamily: 'Outfit_700Bold' },
  userEmail: { color: Colors.textSecondary, fontSize: 14, fontFamily: 'Inter_400Regular', marginTop: 2 },
  userCity: { color: Colors.textMuted, fontSize: 12, fontFamily: 'Inter_500Medium', marginTop: 4 },
  editBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: Colors.surface, justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: Colors.border },
  promoRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: Colors.surface, marginHorizontal: 20, padding: 16, borderRadius: 16, borderWidth: 1, borderColor: 'rgba(201, 168, 76, 0.2)', marginBottom: 32 },
  promoLeft: { flexDirection: 'row', alignItems: 'center' },
  promoText: { color: 'white', fontSize: 16, fontFamily: 'Inter_600SemiBold', marginLeft: 12 },
  promoRight: { flexDirection: 'row', alignItems: 'center' },
  promoBadge: { minWidth: 20, height: 20, borderRadius: 10, backgroundColor: Colors.accent, justifyContent: 'center', alignItems: 'center', marginRight: 8, paddingHorizontal: 4 },
  promoBadgeText: { color: Colors.bg, fontSize: 11, fontFamily: 'Inter_700Bold' },
  section: { marginBottom: 28 },
  sectionTitle: { color: Colors.textSecondary, fontSize: 13, fontFamily: 'Inter_600SemiBold', textTransform: 'uppercase', letterSpacing: 1, marginHorizontal: 20, marginBottom: 12 },
  sectionCard: { backgroundColor: Colors.surface, borderRadius: 18, marginHorizontal: 20, borderWidth: 1, borderColor: Colors.border, overflow: 'hidden' },
  settingsItem: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 16, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.04)' },
  settingsLeft: { flexDirection: 'row', alignItems: 'center' },
  settingsIcon: { width: 34, height: 34, borderRadius: 10, backgroundColor: Colors.surfaceHigh, justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  settingsLabel: { color: Colors.textPrimary, fontSize: 15, fontFamily: 'Inter_500Medium' },
  settingsRight: { flexDirection: 'row', alignItems: 'center' },
  settingsValue: { color: Colors.textSecondary, fontSize: 13, fontFamily: 'Inter_400Regular', marginRight: 8 },
  signOutWrapper: { paddingHorizontal: 20, marginTop: 8 },
  signOutBtn: { backgroundColor: 'rgba(255, 59, 48, 0.1)', borderColor: 'rgba(255, 59, 48, 0.25)', borderWidth: 1, borderRadius: 18, paddingVertical: 16, alignItems: 'center' },
  signOutText: { color: Colors.error, fontSize: 16, fontFamily: 'Inter_700Bold' },
  modalOverlay: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.4)' },
  sheet: { backgroundColor: Colors.surface, borderTopLeftRadius: 28, borderTopRightRadius: 28, paddingHorizontal: 20, paddingTop: 14 },
  sheetHandle: { width: 48, height: 5, borderRadius: 99, backgroundColor: Colors.border, alignSelf: 'center', marginBottom: 18 },
  sheetTitle: { color: Colors.textPrimary, fontFamily: 'Outfit_700Bold', fontSize: 24, textAlign: 'center' },
  sheetSubtitle: { color: Colors.textSecondary, fontFamily: 'Inter_400Regular', fontSize: 14, textAlign: 'center', marginTop: 8, marginBottom: 22 },
  sheetButtons: { flexDirection: 'row', gap: 12 },
  sheetBtn: { flex: 1 },
});
