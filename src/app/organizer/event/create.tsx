import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Alert } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';

import { Colors } from '../../../constants/colors';
import { createOrganizerEvent, getOrganizerVenues } from '../../../services/organizerApi';
import { ResponsiveContainer } from '../../../components/ResponsiveContainer';
import { useOrganizerFormFooterInsets } from '../../../hooks/useOrganizerTabBarInsets';

const CATEGORIES = [
  'Concert',
  'Food Festival',
  'Comedy Show',
  'Cultural Show',
  'DJ Night',
  'Buffet Night',
  'Conference',
  'New Year Party',
  'Sunburn Party',
  'Other',
] as const;

export default function CreateEventScreen() {
  const insets = useSafeAreaInsets();
  const { footerPaddingBottom, scrollPaddingBottom } = useOrganizerFormFooterInsets();
  const router = useRouter();
  const [venues, setVenues] = useState<Array<{ _id: string; name: string; city: string; address: string }>>([]);
  const [isSaving, setIsSaving] = useState(false);
  const [tickets, setTickets] = useState([
    { name: 'General', price: '', totalSeats: '' },
  ]);
  const [form, setForm] = useState({
    title: '',
    category: 'Concert' as (typeof CATEGORIES)[number],
    venue: '',
    date: '',
    startTime: '',
    endTime: '',
    coverImage: '',
    description: '',
    dresscode: '',
    tags: '',
    status: 'published' as 'draft' | 'published',
    ageRestriction: false,
  });

  const loadVenues = useCallback(async () => {
    const data = await getOrganizerVenues();
    setVenues(data.map((venue) => ({
      _id: venue._id,
      name: venue.name,
      city: venue.city,
      address: venue.address,
    })));
  }, []);

  useEffect(() => {
    void loadVenues();
  }, [loadVenues]);

  const handleSubmit = async () => {
    console.log('handleSubmit called', { form, tickets, venues });
    const selectedVenue = venues.find((venue) => venue._id === form.venue);
    const validTickets = tickets
      .map((ticket) => ({
        name: ticket.name.trim(),
        price: Number(ticket.price),
        totalSeats: Number(ticket.totalSeats),
      }))
      .filter((ticket) => ticket.name && ticket.price > 0 && ticket.totalSeats > 0);

    console.log('Validation check:', { hasTitle: !!form.title, hasDate: !!form.date, hasStartTime: !!form.startTime, hasVenue: !!selectedVenue, validTicketsCount: validTickets.length });

    if (!form.title || !form.date || !form.startTime || !selectedVenue || validTickets.length === 0) {
      Alert.alert('Missing details', 'Please add an event title, venue, date, start time, and at least one valid ticket type.');
      return;
    }

    try {
      setIsSaving(true);
      console.log('Calling createOrganizerEvent');
      const event = await createOrganizerEvent({
        title: form.title,
        category: form.category,
        venue: selectedVenue._id,
        date: form.date,
        startTime: form.startTime,
        endTime: form.endTime || undefined,
        city: selectedVenue.city,
        venueName: selectedVenue.name,
        venueAddress: selectedVenue.address,
        coverImage: form.coverImage || undefined,
        description: form.description || undefined,
        ticketTypes: validTickets,
        status: form.status,
        tags: form.tags.split(',').map((item) => item.trim()).filter(Boolean),
        ageRestriction: form.ageRestriction,
        dresscode: form.dresscode || undefined,
      });
      router.replace(`/organizer/event/${event._id}` as any);
    } catch (saveError) {
      console.error('Error creating event:', saveError);
      Alert.alert('Unable to create event', saveError instanceof Error ? saveError.message : 'Please try again.');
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
          <Text style={styles.title}>Create New Event</Text>
          <View style={{ width: 44 }} />
        </View>
      </ResponsiveContainer>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: scrollPaddingBottom }}>
        <ResponsiveContainer>
          <View style={styles.form}>
            <Input label="Event Title" value={form.title} onChangeText={(value) => setForm((current) => ({ ...current, title: value }))} />
            <Text style={styles.inputLabel}>Category</Text>
            <View style={styles.chipsRow}>
              {CATEGORIES.map((category) => (
                <TouchableOpacity key={category} style={[styles.chip, form.category === category && styles.chipActive]} onPress={() => setForm((current) => ({ ...current, category }))}>
                  <Text style={[styles.chipText, form.category === category && styles.chipTextActive]}>{category}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.inputLabel}>Venue</Text>
            <View style={styles.chipsRow}>
              {venues.map((venue) => (
                <TouchableOpacity key={venue._id} style={[styles.chip, form.venue === venue._id && styles.chipActive]} onPress={() => setForm((current) => ({ ...current, venue: venue._id }))}>
                  <Text style={[styles.chipText, form.venue === venue._id && styles.chipTextActive]}>{venue.name}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.row}>
              <Input label="Date (YYYY-MM-DD)" value={form.date} onChangeText={(value) => setForm((current) => ({ ...current, date: value }))} flex />
              <Input label="Start Time" value={form.startTime} onChangeText={(value) => setForm((current) => ({ ...current, startTime: value }))} flex />
            </View>
            <Input label="End Time" value={form.endTime} onChangeText={(value) => setForm((current) => ({ ...current, endTime: value }))} />
            <Input label="Cover Image URL" value={form.coverImage} onChangeText={(value) => setForm((current) => ({ ...current, coverImage: value }))} />
            <Input label="Description" value={form.description} onChangeText={(value) => setForm((current) => ({ ...current, description: value }))} multiline />
            <Input label="Dress Code" value={form.dresscode} onChangeText={(value) => setForm((current) => ({ ...current, dresscode: value }))} />
            <Input label="Tags" value={form.tags} onChangeText={(value) => setForm((current) => ({ ...current, tags: value }))} placeholder="music, summer, outdoor" />

            <View style={styles.switchRow}>
              <Text style={styles.inputLabel}>18+ Event</Text>
              <TouchableOpacity style={[styles.toggle, form.ageRestriction && styles.toggleActive]} onPress={() => setForm((current) => ({ ...current, ageRestriction: !current.ageRestriction }))}>
                <View style={[styles.toggleKnob, form.ageRestriction && styles.toggleKnobActive]} />
              </TouchableOpacity>
            </View>

            <Text style={styles.inputLabel}>Publishing</Text>
            <View style={styles.chipsRow}>
              {['published', 'draft'].map((status) => (
                <TouchableOpacity key={status} style={[styles.chip, form.status === status && styles.chipActive]} onPress={() => setForm((current) => ({ ...current, status: status as typeof form.status }))}>
                  <Text style={[styles.chipText, form.status === status && styles.chipTextActive]}>{status}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <View>
              <View style={styles.sectionHeader}>
                <Text style={styles.inputLabel}>Ticket Types</Text>
                <TouchableOpacity onPress={() => setTickets((current) => [...current, { name: '', price: '', totalSeats: '' }])}>
                  <Text style={styles.addLink}>+ Add ticket</Text>
                </TouchableOpacity>
              </View>
              {tickets.map((ticket, index) => (
                <View key={`${ticket.name}-${index}`} style={styles.ticketCard}>
                  <View style={styles.sectionHeader}>
                    <Text style={styles.ticketTitle}>Ticket {index + 1}</Text>
                    {tickets.length > 1 ? (
                      <TouchableOpacity onPress={() => setTickets((current) => current.filter((_, itemIndex) => itemIndex !== index))}>
                        <Feather name="trash-2" size={18} color={Colors.error} />
                      </TouchableOpacity>
                    ) : null}
                  </View>
                  <Input label="Name" value={ticket.name} onChangeText={(value) => setTickets((current) => current.map((item, itemIndex) => itemIndex === index ? { ...item, name: value } : item))} />
                  <View style={styles.row}>
                    <Input label="Price" value={ticket.price} onChangeText={(value) => setTickets((current) => current.map((item, itemIndex) => itemIndex === index ? { ...item, price: value } : item))} keyboardType="number-pad" flex />
                    <Input label="Seats" value={ticket.totalSeats} onChangeText={(value) => setTickets((current) => current.map((item, itemIndex) => itemIndex === index ? { ...item, totalSeats: value } : item))} keyboardType="number-pad" flex />
                  </View>
                </View>
              ))}
            </View>
          </View>
        </ResponsiveContainer>
      </ScrollView>

      <View style={[styles.footerWrapper, { paddingBottom: footerPaddingBottom }]}>
        <ResponsiveContainer>
          <TouchableOpacity style={styles.submitBtn} onPress={() => void handleSubmit()}>
            <Text style={styles.submitText}>{isSaving ? 'Saving...' : form.status === 'draft' ? 'Save Draft' : 'Publish Event'}</Text>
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
  flex,
  keyboardType,
}: {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  multiline?: boolean;
  placeholder?: string;
  flex?: boolean;
  keyboardType?: 'default' | 'number-pad';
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
  chipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
  },
  chipActive: {
    borderColor: Colors.accent,
    backgroundColor: 'rgba(230, 81, 0, 0.12)',
  },
  chipText: {
    color: Colors.textSecondary,
    fontSize: 13,
    fontFamily: 'Inter_500Medium',
  },
  chipTextActive: {
    color: Colors.accent,
    fontFamily: 'Inter_700Bold',
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  toggle: {
    width: 48,
    height: 28,
    borderRadius: 14,
    backgroundColor: Colors.border,
    padding: 3,
  },
  toggleActive: {
    backgroundColor: Colors.accent,
  },
  toggleKnob: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: 'white',
  },
  toggleKnobActive: {
    marginLeft: 'auto',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  addLink: {
    color: Colors.accent,
    fontSize: 14,
    fontFamily: 'Inter_600SemiBold',
  },
  ticketCard: {
    marginTop: 12,
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
    gap: 12,
  },
  ticketTitle: {
    color: 'white',
    fontSize: 14,
    fontFamily: 'Inter_600SemiBold',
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
