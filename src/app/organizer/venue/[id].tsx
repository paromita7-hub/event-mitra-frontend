import React, { useCallback, useMemo, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image, useWindowDimensions, ActivityIndicator, Alert } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useFocusEffect } from '@react-navigation/native';

import { Colors } from '../../../constants/colors';
import { StatusBadge } from '../../../components/organizer/StatusBadge';
import { AvailabilityCalendar } from '../../../components/organizer/AvailabilityCalendar';
import { BookingRequestCard } from '../../../components/organizer/BookingRequestCard';
import { ReviewCard } from '../../../components/organizer/ReviewCard';
import { getOrganizerVenue, organizerMappers, toggleOrganizerVenueStatus, updateOrganizerVenueAvailability } from '../../../services/organizerApi';
import { useResponsive } from '../../../hooks/useResponsive';
import { useOrganizerStackScrollPadding } from '../../../hooks/useOrganizerTabBarInsets';
import { ResponsiveContainer } from '../../../components/ResponsiveContainer';

export default function VenueManagementScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const scrollPaddingBottom = useOrganizerStackScrollPadding(32);
  const router = useRouter();
  const { width: SCREEN_WIDTH } = useWindowDimensions();
  const { isLarge } = useResponsive();
  const [venue, setVenue] = useState<Awaited<ReturnType<typeof getOrganizerVenue>> | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadVenue = useCallback(async () => {
    if (!id) return;
    try {
      setError(null);
      const data = await getOrganizerVenue(id);
      setVenue(data);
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

  const uiVenue = useMemo(() => (venue ? organizerMappers.mapVenue(venue) : null), [venue]);

  const handleToggleAvailability = async (date: string) => {
    if (!venue) return;

    const normalizedDate = date.split('-').map((part, index) => (index > 0 ? part.padStart(2, '0') : part)).join('-');
    const blockedDates = new Set(venue.availability?.blockedDates || []);
    const bookedDates = new Set(venue.availability?.bookedDates || []);

    if (bookedDates.has(normalizedDate)) {
      Alert.alert('Date already booked', 'Booked dates cannot be blocked from this screen.');
      return;
    }

    if (blockedDates.has(normalizedDate)) {
      blockedDates.delete(normalizedDate);
    } else {
      blockedDates.add(normalizedDate);
    }

    try {
      setIsSaving(true);
      const updated = await updateOrganizerVenueAvailability(venue._id, {
        blockedDates: Array.from(blockedDates),
        bookedDates: Array.from(bookedDates),
      });
      setVenue((current) => (current ? { ...current, availability: updated.availability } : current));
    } catch (availabilityError) {
      Alert.alert('Unable to update availability', availabilityError instanceof Error ? availabilityError.message : 'Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleToggleStatus = async () => {
    if (!venue) return;

    try {
      setIsSaving(true);
      const updated = await toggleOrganizerVenueStatus(venue._id);
      setVenue((current) => (current ? { ...current, status: updated.status } : current));
    } catch (statusError) {
      Alert.alert('Unable to update status', statusError instanceof Error ? statusError.message : 'Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: scrollPaddingBottom }}>
        <View style={styles.imageHeader}>
          <Image source={{ uri: uiVenue?.coverImage || 'https://images.unsplash.com/photo-1511578314322-379afb476865?q=80&w=2070&auto=format&fit=crop' }} style={styles.coverImage} />
          <ResponsiveContainer>
            <View style={[styles.headerOverlay, { paddingTop: insets.top + 10, left: 0, right: 0 }]}>
              <TouchableOpacity onPress={() => router.back()} style={styles.circleBtn}>
                <Feather name="arrow-left" size={20} color="white" />
              </TouchableOpacity>
              <View style={styles.headerRight}>
                {venue ? (
                  <TouchableOpacity style={styles.circleBtn} onPress={() => router.push(`/organizer/venue/edit/${venue._id}` as any)}>
                    <Feather name="edit-2" size={20} color="white" />
                  </TouchableOpacity>
                ) : null}
              </View>
            </View>
          </ResponsiveContainer>
        </View>

        <ResponsiveContainer>
          <View style={styles.body}>
            {isLoading ? (
              <View style={styles.centerState}>
                <ActivityIndicator color={Colors.accent} />
                <Text style={styles.stateText}>Loading venue...</Text>
              </View>
            ) : error || !venue || !uiVenue ? (
              <View style={styles.centerState}>
                <Text style={styles.stateText}>{error || 'Venue not found.'}</Text>
              </View>
            ) : (
              <View style={isLarge ? styles.desktopRow : {}}>
                <View style={isLarge ? { flex: 1.5 } : {}}>
                  <View style={styles.titleRow}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.name}>{uiVenue.name}</Text>
                      <View style={styles.locationRow}>
                        <Feather name="map-pin" size={14} color={Colors.textSecondary} />
                        <Text style={styles.locationText}>{venue.address}</Text>
                      </View>
                    </View>
                    <StatusBadge status={organizerMappers.venueStatusLabel(venue.status)} />
                  </View>

                  <View style={styles.statsStrip}>
                    <View style={styles.stripItem}>
                      <Text style={styles.stripVal}>{venue.capacity}</Text>
                      <Text style={styles.stripLabel}>Capacity</Text>
                    </View>
                    <View style={styles.stripDivider} />
                    <View style={styles.stripItem}>
                      <Text style={styles.stripVal}>₹{(venue.pricePerEvent / 1000).toFixed(0)}k</Text>
                      <Text style={styles.stripLabel}>Price</Text>
                    </View>
                    <View style={styles.stripDivider} />
                    <View style={styles.stripItem}>
                      <Text style={styles.stripVal}>{venue.totalBookings || 0}</Text>
                      <Text style={styles.stripLabel}>Bookings</Text>
                    </View>
                    <View style={styles.stripDivider} />
                    <View style={styles.stripItem}>
                      <Text style={styles.stripVal}>⭐ {(venue.rating || 0).toFixed(1)}</Text>
                      <Text style={styles.stripLabel}>Rating</Text>
                    </View>
                  </View>

                  <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.tagScroll}>
                    {(venue.eventTypes || []).map((tag) => (
                      <View key={tag} style={styles.tag}>
                        <Text style={styles.tagText}>{tag}</Text>
                      </View>
                    ))}
                  </ScrollView>

                  <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Description</Text>
                    <Text style={styles.description}>{venue.description || 'No description added yet.'}</Text>
                  </View>

                  <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Amenities</Text>
                    <View style={styles.amenitiesGrid}>
                      {(venue.amenities || []).map((item) => (
                        <View key={item} style={[styles.amenityTile, { width: isLarge ? 100 : (SCREEN_WIDTH - 64) / 4 }]}>
                          <View style={styles.amenityIcon}>
                            <Feather name={getAmenityIcon(item) as any} size={20} color={Colors.accent} />
                          </View>
                          <Text style={styles.amenityLabel}>{item}</Text>
                        </View>
                      ))}
                    </View>
                  </View>
                </View>

                <View style={isLarge ? { flex: 1, marginLeft: 24 } : {}}>
                  <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Manage Availability</Text>
                    <AvailabilityCalendar
                      bookedDates={(venue.availability?.bookedDates || []).map((item) => item.slice(0, 10))}
                      blockedDates={(venue.availability?.blockedDates || []).map((item) => item.slice(0, 10))}
                      onDateToggle={(value) => void handleToggleAvailability(value)}
                    />
                    {isSaving ? <Text style={styles.inlineState}>Saving availability...</Text> : null}
                  </View>

                  <View style={styles.section}>
                    <View style={styles.sectionHeader}>
                      <Text style={styles.sectionTitle}>Upcoming Bookings</Text>
                      <TouchableOpacity onPress={() => router.push('/organizer/bookings' as any)}>
                        <Text style={styles.seeAll}>View all</Text>
                      </TouchableOpacity>
                    </View>
                    {venue.upcomingBookings.map((booking) => (
                      <BookingRequestCard key={booking.id} booking={booking} compact onPress={(bookingId) => router.push(`/organizer/booking/${bookingId}` as any)} />
                    ))}
                  </View>

                  <View style={styles.section}>
                    <View style={styles.sectionHeader}>
                      <Text style={styles.sectionTitle}>Recent Reviews</Text>
                      <TouchableOpacity onPress={() => router.push('/organizer/reviews' as any)}>
                        <Text style={styles.seeAll}>See all</Text>
                      </TouchableOpacity>
                    </View>
                    {venue.reviews.slice(0, 2).map((review) => (
                      <ReviewCard key={review.id} review={review} />
                    ))}
                  </View>

                  <View style={styles.dangerZone}>
                    <TouchableOpacity style={styles.deactivateBtn} onPress={() => void handleToggleStatus()}>
                      <Text style={styles.deactivateText}>
                        {venue.status === 'active' ? 'Deactivate Listing' : 'Reactivate Listing'}
                      </Text>
                    </TouchableOpacity>
                    <Text style={styles.dangerNote}>
                      Existing confirmed bookings are unaffected by listing status changes.
                    </Text>
                  </View>
                </View>
              </View>
            )}
          </View>
        </ResponsiveContainer>
      </ScrollView>
    </View>
  );
}

const getAmenityIcon = (name: string) => {
  const normalized = name.toLowerCase();
  if (normalized.includes('wifi')) return 'wifi';
  if (normalized.includes('parking')) return 'truck';
  if (normalized.includes('catering')) return 'coffee';
  if (normalized.includes('ac')) return 'wind';
  if (normalized.includes('stage')) return 'film';
  if (normalized.includes('projector')) return 'monitor';
  if (normalized.includes('valet')) return 'user-check';
  return 'plus';
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },
  imageHeader: { height: 300, width: '100%' },
  coverImage: { width: '100%', height: '100%' },
  headerOverlay: {
    position: 'absolute',
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
  },
  headerRight: { flexDirection: 'row', gap: 12 },
  circleBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  body: {
    padding: 20,
    marginTop: -20,
    backgroundColor: Colors.bg,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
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
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 20,
  },
  name: {
    color: 'white',
    fontSize: 24,
    fontFamily: 'Outfit_700Bold',
    marginBottom: 4,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  locationText: {
    color: Colors.textSecondary,
    fontSize: 14,
    flexShrink: 1,
  },
  statsStrip: {
    flexDirection: 'row',
    backgroundColor: Colors.surface,
    padding: 16,
    borderRadius: 16,
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  stripItem: { alignItems: 'center', flex: 1 },
  stripVal: {
    color: 'white',
    fontSize: 16,
    fontFamily: 'Outfit_700Bold',
  },
  stripLabel: {
    color: Colors.textMuted,
    fontSize: 10,
    textTransform: 'uppercase',
    marginTop: 4,
    fontFamily: 'Inter_600SemiBold',
  },
  stripDivider: {
    width: 1,
    height: 24,
    backgroundColor: Colors.border,
  },
  tagScroll: { marginBottom: 24 },
  tag: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: 'rgba(230, 81, 0, 0.1)',
    borderRadius: 100,
    marginRight: 8,
    borderWidth: 1,
    borderColor: 'rgba(230, 81, 0, 0.2)',
  },
  tagText: {
    color: Colors.accent,
    fontSize: 13,
    fontFamily: 'Inter_600SemiBold',
  },
  section: { marginBottom: 32 },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    color: 'white',
    fontSize: 18,
    fontFamily: 'Outfit_700Bold',
    marginBottom: 12,
  },
  description: {
    color: Colors.textSecondary,
    fontSize: 15,
    lineHeight: 24,
  },
  seeAll: {
    color: Colors.accent,
    fontSize: 14,
    fontFamily: 'Inter_600SemiBold',
  },
  amenitiesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  amenityTile: {
    alignItems: 'center',
    gap: 8,
  },
  amenityIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: Colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  amenityLabel: {
    color: Colors.textSecondary,
    fontSize: 11,
    fontFamily: 'Inter_500Medium',
    textAlign: 'center',
  },
  inlineState: {
    color: Colors.textSecondary,
    fontSize: 12,
    marginTop: 10,
  },
  dangerZone: {
    marginTop: 20,
    padding: 20,
    backgroundColor: 'rgba(255, 59, 48, 0.05)',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 59, 48, 0.1)',
  },
  deactivateBtn: {
    height: 52,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.error,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  deactivateText: {
    color: Colors.error,
    fontSize: 15,
    fontFamily: 'Inter_700Bold',
  },
  dangerNote: {
    color: Colors.textMuted,
    fontSize: 12,
    textAlign: 'center',
    fontFamily: 'Inter_400Regular',
  },
  desktopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
});
