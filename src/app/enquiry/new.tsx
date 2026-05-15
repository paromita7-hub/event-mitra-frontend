import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Colors } from '../../constants/colors';
import { enquiryService } from '../../services/enquiryService';
import { AuthButton } from '../../components/auth/AuthButton';
import { useToast } from '../../contexts/ToastContext';

const EVENT_TYPES = ['Birthday', 'Wedding', 'Corporate', 'Party', 'Concert', 'Other'];

export default function NewEnquiryScreen() {
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ organizerId: string; venueId?: string; organizerName?: string }>();
  const { showToast } = useToast();
  const [eventType, setEventType] = useState(EVENT_TYPES[0]);
  const [preferredDate, setPreferredDate] = useState('');
  const [guestCount, setGuestCount] = useState('50');
  const [budgetMin, setBudgetMin] = useState('');
  const [budgetMax, setBudgetMax] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  return (
    <ScrollView style={[styles.container, { paddingTop: insets.top + 10 }]} contentContainerStyle={{ paddingBottom: 40 }}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Feather name="chevron-left" size={24} color="white" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Send Enquiry</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.organizerLabel}>Organizer</Text>
        <Text style={styles.organizerName}>{params.organizerName || 'Event Organizer'}</Text>
      </View>

      <View style={styles.form}>
        <Text style={styles.sectionLabel}>Event Type</Text>
        <View style={styles.pillWrap}>
          {EVENT_TYPES.map((type) => (
            <TouchableOpacity key={type} style={[styles.pill, eventType === type && styles.activePill]} onPress={() => setEventType(type)}>
              <Text style={[styles.pillText, eventType === type && styles.activePillText]}>{type}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.sectionLabel}>Preferred Date</Text>
        <TextInput
          value={preferredDate}
          onChangeText={setPreferredDate}
          placeholder="YYYY-MM-DD"
          placeholderTextColor={Colors.textMuted}
          style={styles.input}
        />

        <Text style={styles.sectionLabel}>Guest Count</Text>
        <TextInput value={guestCount} onChangeText={setGuestCount} keyboardType="number-pad" placeholderTextColor={Colors.textMuted} style={styles.input} />

        <Text style={styles.sectionLabel}>Budget Range</Text>
        <View style={styles.row}>
          <TextInput value={budgetMin} onChangeText={setBudgetMin} keyboardType="number-pad" placeholder="Min ₹" placeholderTextColor={Colors.textMuted} style={[styles.input, styles.half]} />
          <TextInput value={budgetMax} onChangeText={setBudgetMax} keyboardType="number-pad" placeholder="Max ₹" placeholderTextColor={Colors.textMuted} style={[styles.input, styles.half]} />
        </View>

        <Text style={styles.sectionLabel}>Message</Text>
        <TextInput
          value={message}
          onChangeText={setMessage}
          multiline
          placeholder="Tell the organizer what you’re planning..."
          placeholderTextColor={Colors.textMuted}
          style={styles.messageInput}
        />
        {error ? <Text style={styles.error}>{error}</Text> : null}
        <AuthButton
          label="Send Enquiry"
          loading={saving}
          onPress={async () => {
            if (!params.organizerId) {
              setError('Organizer details are missing.');
              return;
            }
            if (message.trim().length < 20) {
              setError('Please add a message with at least 20 characters.');
              return;
            }

            try {
              setSaving(true);
              setError(null);
              await enquiryService.createEnquiry({
                organizerId: params.organizerId,
                venueId: params.venueId,
                eventType,
                preferredDate: preferredDate || undefined,
                guestCount: Number(guestCount || 0) || undefined,
                budgetMin: Number(budgetMin || 0) || undefined,
                budgetMax: Number(budgetMax || 0) || undefined,
                message: message.trim(),
              });
              showToast("Enquiry sent! You'll hear back soon", 'success');
              router.back();
            } catch (saveError) {
              setError(saveError instanceof Error ? saveError.message : 'Unable to send enquiry.');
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
  card: { marginHorizontal: 16, marginBottom: 16, backgroundColor: Colors.surface, borderRadius: 18, borderWidth: 1, borderColor: Colors.border, padding: 16 },
  organizerLabel: { color: Colors.textSecondary, fontFamily: 'Inter_500Medium', fontSize: 12, marginBottom: 8 },
  organizerName: { color: Colors.textPrimary, fontFamily: 'Outfit_700Bold', fontSize: 20 },
  form: { paddingHorizontal: 16 },
  sectionLabel: { color: Colors.textPrimary, fontFamily: 'Inter_600SemiBold', fontSize: 14, marginBottom: 10, marginTop: 10 },
  pillWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  pill: { backgroundColor: Colors.surfaceHigh, borderWidth: 1, borderColor: Colors.border, borderRadius: 999, paddingHorizontal: 14, paddingVertical: 10 },
  activePill: { backgroundColor: Colors.accent, borderColor: Colors.accent },
  pillText: { color: Colors.textPrimary, fontFamily: 'Inter_500Medium', fontSize: 13 },
  activePillText: { color: Colors.bg },
  input: { height: 52, borderRadius: 16, borderWidth: 1, borderColor: Colors.border, backgroundColor: Colors.surface, color: Colors.textPrimary, paddingHorizontal: 14, fontFamily: 'Inter_400Regular' },
  row: { flexDirection: 'row', gap: 10 },
  half: { flex: 1 },
  messageInput: { minHeight: 120, borderRadius: 16, borderWidth: 1, borderColor: Colors.border, backgroundColor: Colors.surface, color: Colors.textPrimary, paddingHorizontal: 14, paddingTop: 14, textAlignVertical: 'top', fontFamily: 'Inter_400Regular', marginBottom: 14 },
  error: { color: Colors.error, fontFamily: 'Inter_500Medium', fontSize: 13, marginBottom: 14 },
});
