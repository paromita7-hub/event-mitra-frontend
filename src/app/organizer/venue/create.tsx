import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Alert } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';

import { Colors } from '../../../constants/colors';
import { createOrganizerVenue } from '../../../services/organizerApi';
import { ResponsiveContainer } from '../../../components/ResponsiveContainer';
import { useOrganizerFormFooterInsets } from '../../../hooks/useOrganizerTabBarInsets';

export default function CreateVenueScreen() {
  const insets = useSafeAreaInsets();
  const { footerPaddingBottom, scrollPaddingBottom } = useOrganizerFormFooterInsets();
  const router = useRouter();
  const [isSaving, setIsSaving] = useState(false);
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

  const handleSubmit = async () => {
    console.log('handleSubmit called', form);
    if (!form.name || !form.city || !form.address || !form.capacity || !form.pricePerEvent) {
      Alert.alert('Missing details', 'Please fill the venue name, city, address, capacity, and price.');
      return;
    }

    try {
      setIsSaving(true);
      console.log('Calling createOrganizerVenue');
      const venue = await createOrganizerVenue({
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
      router.replace(`/organizer/venue/${venue._id}` as any);
    } catch (saveError) {
      console.error('Error creating venue:', saveError);
      Alert.alert('Unable to create venue', saveError instanceof Error ? saveError.message : 'Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <ResponsiveContainer>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.closeBtn}>
            <Feather name="x" size={24} color="white" />
          </TouchableOpacity>
          <Text style={styles.title}>Add New Venue</Text>
          <View style={{ width: 44 }} />
        </View>
      </ResponsiveContainer>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: scrollPaddingBottom }}>
        <ResponsiveContainer>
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
            <Input label="Event Types" value={form.eventTypes} onChangeText={(value) => setForm((current) => ({ ...current, eventTypes: value }))} placeholder="Wedding, Reception, Corporate Event" />
            <Input label="Amenities" value={form.amenities} onChangeText={(value) => setForm((current) => ({ ...current, amenities: value }))} placeholder="WiFi, Parking, Catering" />
            <View style={styles.row}>
              <Input label="Min Advance Days" value={form.minAdvanceBookingDays} onChangeText={(value) => setForm((current) => ({ ...current, minAdvanceBookingDays: value }))} keyboardType="number-pad" flex />
              <Input label="Security Deposit" value={form.securityDeposit} onChangeText={(value) => setForm((current) => ({ ...current, securityDeposit: value }))} keyboardType="number-pad" flex />
            </View>
            <View style={styles.row}>
              <Input label="Check-in Time" value={form.checkInTime} onChangeText={(value) => setForm((current) => ({ ...current, checkInTime: value }))} flex />
              <Input label="Check-out Time" value={form.checkOutTime} onChangeText={(value) => setForm((current) => ({ ...current, checkOutTime: value }))} flex />
            </View>
            <View>
              <Text style={styles.inputLabel}>Cancellation Policy</Text>
              <View style={styles.optionsRow}>
                {[
                  { label: 'Full Refund', value: 'full_refund' },
                  { label: 'Partial Refund', value: 'partial_refund' },
                  { label: 'No Refund', value: 'no_refund' },
                ].map((option) => (
                  <TouchableOpacity
                    key={option.value}
                    style={[styles.optionChip, form.cancellationPolicy === option.value && styles.optionChipActive]}
                    onPress={() => setForm((current) => ({ ...current, cancellationPolicy: option.value as typeof form.cancellationPolicy }))}
                  >
                    <Text style={[styles.optionText, form.cancellationPolicy === option.value && styles.optionTextActive]}>
                      {option.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
            <Input label="Special Terms" value={form.specialTerms} onChangeText={(value) => setForm((current) => ({ ...current, specialTerms: value }))} multiline />
          </View>
        </ResponsiveContainer>
      </ScrollView>

      <View style={[styles.footerWrapper, { paddingBottom: footerPaddingBottom }]}>
        <ResponsiveContainer>
          <TouchableOpacity style={styles.submitBtn} onPress={() => void handleSubmit()}>
            <Text style={styles.submitText}>{isSaving ? 'Saving...' : 'Create Venue'}</Text>
          </TouchableOpacity>
        </ResponsiveContainer>
      </View>
    </View>
  );
}

const Input = ({
  label,
  value,
  onChangeText,
  multiline,
  placeholder,
  keyboardType,
  flex,
}: {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  multiline?: boolean;
  placeholder?: string;
  keyboardType?: 'default' | 'number-pad';
  flex?: boolean;
}) => (
  <View style={[styles.inputGroup, flex && { flex: 1 }]}>
    <Text style={styles.inputLabel}>{label}</Text>
    <TextInput
      style={[styles.input, multiline && styles.textarea]}
      value={value}
      onChangeText={onChangeText}
      placeholder={placeholder}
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
  form: {
    gap: 16,
    paddingBottom: 24,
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
  optionsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 8,
  },
  optionChip: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
  },
  optionChipActive: {
    borderColor: Colors.accent,
    backgroundColor: 'rgba(230, 81, 0, 0.12)',
  },
  optionText: {
    color: Colors.textSecondary,
    fontSize: 13,
    fontFamily: 'Inter_500Medium',
  },
  optionTextActive: {
    color: Colors.accent,
    fontFamily: 'Inter_700Bold',
  },
  footerWrapper: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: Colors.bg,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  submitBtn: {
    marginTop: 16,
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
