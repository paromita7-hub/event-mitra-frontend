import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Image, TouchableOpacity, Modal, Dimensions } from 'react-native';
import { Feather, MaterialIcons, Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import Animated, { FadeIn, FadeOut, SlideInDown, SlideOutDown } from 'react-native-reanimated';

import { Colors } from '../../constants/colors';
import { useAuth } from '../../constants/authStore';
import { AuthButton } from '../../components/auth/AuthButton';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

const SettingsItem = ({ icon, label, value, color = 'white', showChevron = true, onPress }: any) => (
  <TouchableOpacity style={styles.settingsItem} onPress={onPress}>
    <View style={styles.settingsLeft}>
      <View style={styles.settingsIcon}>
        <Feather name={icon} size={20} color={label === 'Sign Out' ? Colors.error : Colors.textSecondary} />
      </View>
      <Text style={[styles.settingsLabel, label === 'Sign Out' && { color: Colors.error }]}>{label}</Text>
    </View>
    <View style={styles.settingsRight}>
      {value && <Text style={styles.settingsValue}>{value}</Text>}
      {showChevron && <Feather name="chevron-right" size={18} color={Colors.textMuted} />}
    </View>
  </TouchableOpacity>
);

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { user, logout } = useAuth();
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  const handleLogout = () => {
    setShowLogoutConfirm(false);
    logout();
    router.replace('/auth/welcome' as any);
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top + 20 }]}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }}>
        {/* Profile Header */}
        <View style={styles.header}>
          <View style={[styles.avatar, { backgroundColor: Colors.accent }]}>
            <Text style={styles.avatarText}>{user?.avatar || 'U'}</Text>
          </View>
          <View style={styles.userInfo}>
            <Text style={styles.userName}>👋 Hi {user?.firstName || 'User'}</Text>
            <Text style={styles.userEmail}>{user?.email || 'user@example.com'}</Text>
          </View>
          <TouchableOpacity style={styles.editBtn}>
            <Feather name="edit-2" size={20} color="white" />
          </TouchableOpacity>
        </View>

        {/* Promo Row */}
        <TouchableOpacity style={styles.promoRow}>
          <View style={styles.promoLeft}>
            <MaterialIcons name="local-offer" size={24} color={Colors.accent} />
            <Text style={styles.promoText}>Your promos</Text>
          </View>
          <View style={styles.promoRight}>
            <View style={styles.promoBadge}>
              <Text style={styles.promoBadgeText}>1</Text>
            </View>
            <Feather name="chevron-right" size={20} color={Colors.textMuted} />
          </View>
        </TouchableOpacity>

        {/* Settings Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Settings</Text>
          <View style={styles.sectionCard}>
            <SettingsItem icon="user" label="Personal Details" />
            <SettingsItem icon="credit-card" label="Saved Payment Cards" />
            <SettingsItem icon="dollar-sign" label="Currency" value="₹ Indian Rupee" />
            <SettingsItem icon="globe" label="Language" value="English" />
            <SettingsItem icon="moon" label="Appearance" value="System default" />
            <SettingsItem icon="bell" label="Notifications" />
          </View>
        </View>

        {/* Support Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Support</Text>
          <View style={styles.sectionCard}>
            <SettingsItem icon="info" label="About EventMitra" />
            <SettingsItem icon="help-circle" label="Help Center" />
            <SettingsItem icon="shield" label="Privacy Policy" />
            <SettingsItem icon="file-text" label="Terms of Service" />
          </View>
        </View>

        {/* Sign Out */}
        <View style={styles.signOutWrapper}>
          <TouchableOpacity style={styles.signOutBtn} onPress={() => setShowLogoutConfirm(true)}>
            <Text style={styles.signOutText}>Sign Out</Text>
          </TouchableOpacity>
        </View>
        
        <Text style={styles.versionText}>Version 1.0.0 (Build 124)</Text>
      </ScrollView>

      {/* Logout Confirmation Bottom Sheet */}
      <Modal
        visible={showLogoutConfirm}
        transparent
        animationType="none"
        onRequestClose={() => setShowLogoutConfirm(false)}
      >
        <View style={styles.modalOverlay}>
          <Animated.View 
            entering={FadeIn} 
            exiting={FadeOut} 
            style={StyleSheet.absoluteFill}
          >
            <TouchableOpacity 
              style={StyleSheet.absoluteFill} 
              activeOpacity={1} 
              onPress={() => setShowLogoutConfirm(false)} 
            />
          </Animated.View>
          
          <Animated.View 
            entering={SlideInDown.springify().damping(20)} 
            exiting={SlideOutDown} 
            style={[styles.sheet, { paddingBottom: insets.bottom + 20 }]}
          >
            <View style={styles.sheetHandle} />
            <Text style={styles.sheetTitle}>Sign Out?</Text>
            <Text style={styles.sheetSubtitle}>Are you sure you want to sign out of EventMitra?</Text>
            
            <View style={styles.sheetButtons}>
              <AuthButton 
                label="Cancel" 
                variant="secondary" 
                onPress={() => setShowLogoutConfirm(false)}
                style={styles.sheetBtn}
              />
              <AuthButton 
                label="Sign Out" 
                onPress={handleLogout}
                style={[styles.sheetBtn, { backgroundColor: Colors.error }]}
              />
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
  avatarText: { color: Colors.bg, fontSize: 24, fontFamily: 'Outfit_700Bold' },
  userInfo: { flex: 1, marginLeft: 16 },
  userName: { color: 'white', fontSize: 24, fontFamily: 'Outfit_700Bold' },
  userEmail: { color: Colors.textSecondary, fontSize: 14, fontFamily: 'Inter_400Regular', marginTop: 2 },
  editBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: Colors.surface, justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: Colors.border },
  promoRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: Colors.surface, marginHorizontal: 20, padding: 16, borderRadius: 16, borderWidth: 1, borderColor: 'rgba(201, 168, 76, 0.2)', marginBottom: 32 },
  promoLeft: { flexDirection: 'row', alignItems: 'center' },
  promoText: { color: 'white', fontSize: 16, fontFamily: 'Inter_600SemiBold', marginLeft: 12 },
  promoRight: { flexDirection: 'row', alignItems: 'center' },
  promoBadge: { width: 20, height: 20, borderRadius: 10, backgroundColor: Colors.accent, justifyContent: 'center', alignItems: 'center', marginRight: 8 },
  promoBadgeText: { color: Colors.bg, fontSize: 12, fontFamily: 'Outfit_700Bold' },
  section: { marginBottom: 32, paddingHorizontal: 20 },
  sectionTitle: { color: 'white', fontSize: 18, fontFamily: 'Outfit_700Bold', marginBottom: 16 },
  sectionCard: { backgroundColor: Colors.surface, borderRadius: 16, overflow: 'hidden', borderWidth: 1, borderColor: Colors.border },
  settingsItem: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.05)' },
  settingsLeft: { flexDirection: 'row', alignItems: 'center' },
  settingsIcon: { width: 32, height: 32, justifyContent: 'center' },
  settingsLabel: { color: 'white', fontSize: 15, fontFamily: 'Inter_500Medium', marginLeft: 4 },
  settingsRight: { flexDirection: 'row', alignItems: 'center' },
  settingsValue: { color: Colors.textSecondary, fontSize: 14, fontFamily: 'Inter_400Regular', marginRight: 10 },
  signOutWrapper: { paddingHorizontal: 20, marginTop: 8 },
  signOutBtn: { borderWidth: 1, borderColor: Colors.error, borderRadius: 100, paddingVertical: 14, alignItems: 'center' },
  signOutText: { color: Colors.error, fontSize: 16, fontFamily: 'Inter_600SemiBold' },
  versionText: { color: Colors.textMuted, fontSize: 12, fontFamily: 'Inter_400Regular', textAlign: 'center', marginTop: 24 },
  modalOverlay: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.7)' },
  sheet: { backgroundColor: Colors.surfaceHigh, borderTopLeftRadius: 32, borderTopRightRadius: 32, padding: 24, alignItems: 'center' },
  sheetHandle: { width: 40, height: 4, backgroundColor: Colors.border, borderRadius: 2, marginBottom: 20 },
  sheetTitle: { fontFamily: 'Outfit_600SemiBold', fontSize: 20, color: 'white', marginBottom: 12 },
  sheetSubtitle: { fontFamily: 'Inter_400Regular', fontSize: 15, color: Colors.textSecondary, textAlign: 'center', marginBottom: 32 },
  sheetButtons: { flexDirection: 'row', gap: 12, width: '100%' },
  sheetBtn: { flex: 1 },
});
