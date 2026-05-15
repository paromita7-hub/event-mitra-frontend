import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Colors } from '../../constants/colors';
import { useAuth } from '../../constants/authStore';
import { AuthInput } from '../../components/auth/AuthInput';
import { AuthButton } from '../../components/auth/AuthButton';
import { userService } from '../../services/userService';
import { useToast } from '../../contexts/ToastContext';

export default function PersonalDetailsScreen() {
  const insets = useSafeAreaInsets();
  const { user, updateUser } = useAuth();
  const { showToast } = useToast();
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    phone: '',
    city: '',
    email: '',
  });
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setForm({
      firstName: user?.firstName || '',
      lastName: user?.lastName || '',
      phone: user?.phone || '',
      city: user?.city || '',
      email: user?.email || '',
    });
  }, [user]);

  return (
    <ScrollView style={[styles.container, { paddingTop: insets.top + 10 }]} contentContainerStyle={{ paddingBottom: 40 }}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Feather name="chevron-left" size={24} color="white" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Personal Details</Text>
      </View>

      <View style={styles.form}>
        <AuthInput label="First Name" value={form.firstName} onChangeText={(value) => setForm((current) => ({ ...current, firstName: value }))} />
        <AuthInput label="Last Name" value={form.lastName} onChangeText={(value) => setForm((current) => ({ ...current, lastName: value }))} />
        <AuthInput label="Phone Number" keyboardType="phone-pad" value={form.phone} onChangeText={(value) => setForm((current) => ({ ...current, phone: value }))} />
        <AuthInput label="City" value={form.city} onChangeText={(value) => setForm((current) => ({ ...current, city: value }))} />
        <AuthInput label="Email" editable={false} value={form.email} />
        <Text style={styles.note}>Contact support to change email.</Text>
        {error ? <Text style={styles.error}>{error}</Text> : null}
        <AuthButton
          label="Save Changes"
          loading={saving}
          onPress={async () => {
            if (!form.firstName.trim() || !form.lastName.trim()) {
              setError('First name and last name are required.');
              return;
            }

            try {
              setSaving(true);
              setError(null);
              const updated = await userService.updateMe({
                firstName: form.firstName.trim(),
                lastName: form.lastName.trim(),
                phone: form.phone.trim(),
                city: form.city.trim(),
              });
              updateUser({
                id: updated.id,
                role: updated.role,
                firstName: updated.firstName,
                lastName: updated.lastName,
                email: updated.email,
                phone: updated.phone,
                city: updated.city,
                avatar: updated.profileImage || updated.avatar,
              });
              showToast('Profile updated', 'success');
              router.back();
            } catch (saveError) {
              setError(saveError instanceof Error ? saveError.message : 'Unable to save profile.');
            } finally {
              setSaving(false);
            }
          }}
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, marginBottom: 16 },
  backBtn: { width: 42, height: 42, borderRadius: 21, justifyContent: 'center', alignItems: 'center', backgroundColor: Colors.surface, marginRight: 12 },
  headerTitle: { color: Colors.textPrimary, fontFamily: 'Outfit_700Bold', fontSize: 26 },
  form: { paddingHorizontal: 16, paddingTop: 6 },
  note: { color: Colors.textMuted, fontFamily: 'Inter_400Regular', fontSize: 12, marginTop: -8, marginBottom: 18 },
  error: { color: Colors.error, fontFamily: 'Inter_500Medium', fontSize: 13, marginBottom: 14 },
});
