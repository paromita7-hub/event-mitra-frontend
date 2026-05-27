import React, { useCallback, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Alert, ActivityIndicator } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useFocusEffect } from '@react-navigation/native';

import { Colors } from '../../../../constants/colors';
import { getOrganizerVenue, updateOrganizerVenue } from '../../../../services/organizerApi';
import { useOrganizerFormFooterInsets } from '../../../../hooks/useOrganizerTabBarInsets';

export default function EditVenueScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const { footerPaddingBottom, scrollPaddingBottom } = useOrganizerFormFooterInsets();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({
    name: '',
    city: '',
    address: '',
    capacity: '',
    pricePerEvent: '',
    coverImage: '',
    description: '',
    eventTypes: '',
    amenities: '',
    minAdvanceBookingDays: '7',
    checkInTime: '',
    checkOutTime: '',
    securityDeposit: '0',
    specialTerms: '',
    cancellationPolicy: 'partial_refund' as 'full_refund' | 'partial_refund' | 'no_refund',
  });

  const loadVenue = useCallback(async () => {
    if (!id) return;
    try {
      setError(null);
      const venue = await getOrganizerVenue(id);
      setForm({
        name: venue.name,
        city: venue.city,
        address: venue.address,
        capacity: String(venue.capacity),
        pricePerEvent: String(venue.pricePerEvent),
        coverImage: venue.coverImage || '',
        description: venue.description || '',
        eventTypes: (venue.eventTypes || []).join(', '),
        amenities: (venue.amenities || []).join(', '),
        minAdvanceBookingDays: String(venue.policies?.minAdvanceBookingDays || 7),
        checkInTime: venue.policies?.checkInTime || '',
        checkOutTime: venue.policies?.checkOutTime || '',
        securityDeposit: String(venue.policies?.securityDeposit || 0),
        specialTerms: venue.policies?.specialTerms || '',
        cancellationPolicy: venue.policies?.cancellationPolicy || 'partial_refund',
      });
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'Unable to load venue.');
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useFocusEffect(
    useCallback(() => {
      setIsLoading(true);
      void loadVenue();
    }, [loadVenue]),
  );

  const handleSubmit = async () => {
    if (!id) return;
    try {
      setIsSaving(true);
      await updateOrganizerVenue(id, {
        name: form.name,
        city: form.city,
        address: form.address,
        description: form.description,
        coverImage: form.coverImage || undefined,
        capacity: Number(form.capacity),
        pricePerEvent: Number(form.pricePerEvent),
        eventTypes: form.eventTypes.split(',').map((item) => item.trim()).filter(Boolean),
        amenities: form.amenities.split(',').map((item) => item.trim()).filter(Boolean),
        policies: {
          minAdvanceBookingDays: Number(form.minAdvanceBookingDays || 0),
          cancellationPolicy: form.cancellationPolicy,
          checkInTime: form.checkInTime || undefined,
          checkOutTime: form.checkOutTime || undefined,
          securityDeposit: Number(form.securityDeposit || 0),
          specialTerms: form.specialTerms || undefined,
        },
      });
      router.replace(`/organizer/venue/${id}` as any);
    } catch (saveError) {
      Alert.alert('Unable to save venue', saveError instanceof Error ? saveError.message : 'Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.closeBtn}>
          <Feather name="x" size={24} color="white" />
        </TouchableOpacity>
        <Text style={styles.title}>Edit Venue</Text>
        <View style={{ width: 44 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: scrollPaddingBottom, paddingHorizontal: 20 }}>
        {isLoading ? (
          <View style={styles.centerState}>
            <ActivityIndicator color={Colors.accent} />
            <Text style={styles.stateText}>Loading venue...</Text>
          </View>
        ) : error ? (
          <View style={styles.centerState}>
            <Text style={styles.stateText}>{error}</Text>
          </View>
        ) : (
          <View style={styles.form}>
            <Input label="Venue Name" value={form.name} onChangeText={(value) => setForm((current) => ({ ...current, name: value }))} />
            <Input label="City" value={form.city} onChangeText={(value) => setForm((current) => ({ ...current, city: value }))} />
            <Input label="Address" value={form.address} onChangeText={(value) => setForm((current) => ({ ...current, address: value }))} multiline />
            <View style={styles.row}>
              <Input label="Capacity" value={form.capacity} onChangeText={(value) => setForm((current) => ({ ...current, capacity: value }))} keyboardType="number-pad" flex />
              <Input label="Price / Event" value={form.pricePerEvent} onChangeText={(value) => setForm((current) => ({ ...current, pricePerEvent: value }))} keyboardType="number-pad" flex />
            </View>
            <Input label="Cover Image URL" value={form.coverImage} onChangeText={(value) => setForm((current) => ({ ...current, coverImage: value }))} />
            <Input label="Description" value={form.description} onChangeText={(value) => setForm((current) => ({ ...current, description: value }))} multiline />
            <Input label="Event Types" value={form.eventTypes} onChangeText={(value) => setForm((current) => ({ ...current, eventTypes: value }))} />
            <Input label="Amenities" value={form.amenities} onChangeText={(value) => setForm((current) => ({ ...current, amenities: value }))} />
            <View style={styles.row}>
              <Input label="Min Advance Days" value={form.minAdvanceBookingDays} onChangeText={(value) => setForm((current) => ({ ...current, minAdvanceBookingDays: value }))} keyboardType="number-pad" flex />
              <Input label="Security Deposit" value={form.securityDeposit} onChangeText={(value) => setForm((current) => ({ ...current, securityDeposit: value }))} keyboardType="number-pad" flex />
            </View>
            <View style={styles.row}>
              <Input label="Check-in Time" value={form.checkInTime} onChangeText={(value) => setForm((current) => ({ ...current, checkInTime: value }))} flex />
              <Input label="Check-out Time" value={form.checkOutTime} onChangeText={(value) => setForm((current) => ({ ...current, checkOutTime: value }))} flex />
            </View>
            <Input label="Special Terms" value={form.specialTerms} onChangeText={(value) => setForm((current) => ({ ...current, specialTerms: value }))} multiline />
          </View>
        )}
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: footerPaddingBottom }]}>
        <TouchableOpacity style={styles.submitBtn} onPress={() => void handleSubmit()}>
          <Text style={styles.submitText}>{isSaving ? 'Saving...' : 'Save Changes'}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const Input = ({
  label,
  value,
  onChangeText,
  multiline,
  keyboardType,
  flex,
}: {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  multiline?: boolean;
  keyboardType?: 'default' | 'number-pad';
  flex?: boolean;
}) => (
  <View style={[styles.inputGroup, flex && { flex: 1 }]}>
    <Text style={styles.inputLabel}>{label}</Text>
    <TextInput
      style={[styles.input, multiline && styles.textarea]}
      value={value}
      onChangeText={onChangeText}
      placeholderTextColor={Colors.textMuted}
      multiline={multiline}
      keyboardType={keyboardType}
    />
  </View>
);

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  closeBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    color: 'white',
    fontSize: 20,
    fontFamily: 'Outfit_700Bold',
  },
  centerState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  stateText: {
    color: Colors.textSecondary,
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
    marginTop: 12,
    textAlign: 'center',
  },
  form: {
    gap: 16,
  },
  row: {
    flexDirection: 'row',
    gap: 12,
  },
  inputGroup: {
    gap: 8,
  },
  inputLabel: {
    color: 'white',
    fontSize: 14,
    fontFamily: 'Inter_600SemiBold',
  },
  input: {
    backgroundColor: Colors.surface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: 'white',
  },
  textarea: {
    minHeight: 96,
    textAlignVertical: 'top',
  },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 20,
    paddingTop: 20,
    backgroundColor: Colors.bg,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  submitBtn: {
    backgroundColor: Colors.accent,
    height: 56,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  submitText: {
    color: 'white',
    fontSize: 16,
    fontFamily: 'Inter_700Bold',
  },
});
