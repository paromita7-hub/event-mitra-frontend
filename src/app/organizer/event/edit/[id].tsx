import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Alert, ActivityIndicator } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useFocusEffect } from '@react-navigation/native';

import { Colors } from '../../../../constants/colors';
import { getOrganizerEvent, getOrganizerVenues, updateOrganizerEvent } from '../../../../services/organizerApi';
import { useOrganizerFormFooterInsets } from '../../../../hooks/useOrganizerTabBarInsets';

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

export default function EditEventScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const { footerPaddingBottom, scrollPaddingBottom } = useOrganizerFormFooterInsets();
  const router = useRouter();
  const [venues, setVenues] = useState<Array<{ _id: string; name: string; city: string; address: string }>>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [tickets, setTickets] = useState<Array<{ name: string; price: string; totalSeats: string; soldSeats: number }>>([]);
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
    status: 'published' as 'draft' | 'published' | 'paused' | 'completed' | 'cancelled',
    ageRestriction: false,
  });

  const loadData = useCallback(async () => {
    if (!id) return;
    try {
      setError(null);
      const [event, venueData] = await Promise.all([getOrganizerEvent(id), getOrganizerVenues()]);
      setVenues(venueData.map((venue) => ({
        _id: venue._id,
        name: venue.name,
        city: venue.city,
        address: venue.address,
      })));
      setForm({
        title: event.title,
        category: event.category as typeof form.category,
        venue: event.venue || '',
        date: event.date.slice(0, 10),
        startTime: event.startTime,
        endTime: event.endTime || '',
        coverImage: event.coverImage || '',
        description: event.description || '',
        dresscode: event.dresscode || '',
        tags: (event.tags || []).join(', '),
        status: event.status,
        ageRestriction: Boolean(event.ageRestriction),
      });
      setTickets(
        event.ticketTypes.map((ticket) => ({
          name: ticket.name,
          price: String(ticket.price),
          totalSeats: String(ticket.totalSeats),
          soldSeats: ticket.soldSeats,
        })),
      );
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'Unable to load event.');
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    void getOrganizerVenues().then((data) =>
      setVenues(data.map((venue) => ({ _id: venue._id, name: venue.name, city: venue.city, address: venue.address }))),
    );
  }, []);

  useFocusEffect(
    useCallback(() => {
      setIsLoading(true);
      void loadData();
    }, [loadData]),
  );

  const handleSubmit = async () => {
    if (!id) return;
    const selectedVenue = venues.find((venue) => venue._id === form.venue);
    const validTickets = tickets
      .map((ticket) => ({
        name: ticket.name.trim(),
        price: Number(ticket.price),
        totalSeats: Number(ticket.totalSeats),
        soldSeats: ticket.soldSeats,
      }))
      .filter((ticket) => ticket.name && ticket.price > 0 && ticket.totalSeats > 0);

    if (!selectedVenue || validTickets.length === 0) {
      Alert.alert('Missing details', 'Please choose a venue and keep at least one valid ticket type.');
      return;
    }

    try {
      setIsSaving(true);
      await updateOrganizerEvent(id, {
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
      router.replace(`/organizer/event/${id}` as any);
    } catch (saveError) {
      Alert.alert('Unable to save event', saveError instanceof Error ? saveError.message : 'Please try again.');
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
        <Text style={styles.title}>Edit Event</Text>
        <View style={{ width: 44 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: scrollPaddingBottom, paddingHorizontal: 20 }}>
        {isLoading ? (
          <View style={styles.centerState}>
            <ActivityIndicator color={Colors.accent} />
            <Text style={styles.stateText}>Loading event...</Text>
          </View>
        ) : error ? (
          <View style={styles.centerState}>
            <Text style={styles.stateText}>{error}</Text>
          </View>
        ) : (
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
            <Input label="Tags" value={form.tags} onChangeText={(value) => setForm((current) => ({ ...current, tags: value }))} />
            <View style={styles.sectionHeader}>
              <Text style={styles.inputLabel}>Ticket Types</Text>
              <TouchableOpacity onPress={() => setTickets((current) => [...current, { name: '', price: '', totalSeats: '', soldSeats: 0 }])}>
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
                  <Input label="Price" value={ticket.price} onChangeText={(value) => setTickets((current) => current.map((item, itemIndex) => itemIndex === index ? { ...item, price: value } : item))} flex />
                  <Input label="Seats" value={ticket.totalSeats} onChangeText={(value) => setTickets((current) => current.map((item, itemIndex) => itemIndex === index ? { ...item, totalSeats: value } : item))} flex />
                </View>
                <Text style={styles.ticketHint}>{ticket.soldSeats} tickets already sold</Text>
              </View>
            ))}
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
  flex,
}: {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  multiline?: boolean;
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
  ticketHint: {
    color: Colors.textMuted,
    fontSize: 12,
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
