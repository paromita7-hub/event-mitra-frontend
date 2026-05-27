import React, { useCallback, useMemo, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image, ActivityIndicator, Alert } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useFocusEffect } from '@react-navigation/native';
import Svg, { Circle } from 'react-native-svg';

import { Colors } from '../../../constants/colors';
import { StatusBadge } from '../../../components/organizer/StatusBadge';
import { ReviewCard } from '../../../components/organizer/ReviewCard';
import { getOrganizerEvent, organizerMappers, toggleOrganizerEventStatus, updateOrganizerEvent } from '../../../services/organizerApi';
import { useResponsive } from '../../../hooks/useResponsive';
import { useOrganizerStackScrollPadding } from '../../../hooks/useOrganizerTabBarInsets';
import { ResponsiveContainer } from '../../../components/ResponsiveContainer';

const TicketSoldDonut = ({ progress }: { progress: number }) => {
  const size = 120;
  const strokeWidth = 12;
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const strokeDashoffset = circumference - progress * circumference;

  return (
    <View style={styles.donutContainer}>
      <Svg width={size} height={size}>
        <Circle cx={size / 2} cy={size / 2} r={radius} stroke="rgba(255,255,255,0.05)" strokeWidth={strokeWidth} fill="none" />
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={Colors.accent}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          fill="none"
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </Svg>
      <View style={styles.donutOverlay}>
        <Text style={styles.donutVal}>{(progress * 100).toFixed(0)}%</Text>
        <Text style={styles.donutLabel}>Sold</Text>
      </View>
    </View>
  );
};

export default function EventManagementScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const scrollPaddingBottom = useOrganizerStackScrollPadding(32);
  const router = useRouter();
  const { isLarge, isMedium } = useResponsive();
  const [event, setEvent] = useState<Awaited<ReturnType<typeof getOrganizerEvent>> | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadEvent = useCallback(async () => {
    if (!id) return;
    try {
      setError(null);
      const data = await getOrganizerEvent(id);
      setEvent(data);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'Unable to load event.');
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useFocusEffect(
    useCallback(() => {
      setIsLoading(true);
      void loadEvent();
    }, [loadEvent]),
  );

  const uiEvent = useMemo(() => (event ? organizerMappers.mapEvent(event) : null), [event]);
  const totalSeats = event?.ticketTypes.reduce((sum, ticket) => sum + ticket.totalSeats, 0) || 0;
  const soldSeats = event?.ticketTypes.reduce((sum, ticket) => sum + ticket.soldSeats, 0) || 0;
  const progress = totalSeats > 0 ? soldSeats / totalSeats : 0;

  const handleToggleSales = async () => {
    if (!event) return;

    try {
      setIsSaving(true);
      const updated = await toggleOrganizerEventStatus(event._id);
      setEvent((current) => (current ? { ...current, status: updated.status } : current));
    } catch (statusError) {
      Alert.alert('Unable to update event status', statusError instanceof Error ? statusError.message : 'Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancelEvent = async () => {
    if (!event) return;

    try {
      setIsSaving(true);
      const updated = await updateOrganizerEvent(event._id, { status: 'cancelled' });
      setEvent((current) => (current ? { ...current, status: updated.status } : current));
    } catch (cancelError) {
      Alert.alert('Unable to cancel event', cancelError instanceof Error ? cancelError.message : 'Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: scrollPaddingBottom }}>
        <View style={styles.imageHeader}>
          <Image source={{ uri: uiEvent?.coverImage || 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?q=80&w=2070&auto=format&fit=crop' }} style={styles.coverImage} />
          <ResponsiveContainer>
            <View style={[styles.headerOverlay, { paddingTop: insets.top + 10, left: 0, right: 0 }]}>
              <TouchableOpacity onPress={() => router.back()} style={styles.circleBtn}>
                <Feather name="arrow-left" size={20} color="white" />
              </TouchableOpacity>
              {event ? (
                <TouchableOpacity style={styles.circleBtn} onPress={() => router.push(`/organizer/event/edit/${event._id}` as any)}>
                  <Feather name="edit-2" size={20} color="white" />
                </TouchableOpacity>
              ) : null}
            </View>
          </ResponsiveContainer>
        </View>

        <ResponsiveContainer>
          <View style={styles.body}>
            {isLoading ? (
              <View style={styles.centerState}>
                <ActivityIndicator color={Colors.accent} />
                <Text style={styles.stateText}>Loading event...</Text>
              </View>
            ) : error || !event || !uiEvent ? (
              <View style={styles.centerState}>
                <Text style={styles.stateText}>{error || 'Event not found.'}</Text>
              </View>
            ) : (
              <View style={isLarge ? styles.desktopRow : {}}>
                <View style={isLarge ? { flex: 1.5 } : {}}>
                  <View style={styles.titleRow}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.title}>{event.title}</Text>
                      <View style={styles.infoRow}>
                        <Feather name="calendar" size={14} color={Colors.textSecondary} />
                        <Text style={styles.infoText}>{uiEvent.date} · {event.startTime}</Text>
                      </View>
                    </View>
                    <StatusBadge status={organizerMappers.eventStatusLabel(event.status)} />
                  </View>

                  <View style={styles.venueRow}>
                    <Feather name="map-pin" size={16} color={Colors.accent} />
                    <Text style={styles.venueText}>{event.venueName || 'Venue TBA'}</Text>
                  </View>

                  <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Ticket Sales Overview</Text>
                    <View style={styles.salesCard}>
                      <View style={[styles.salesSummary, isMedium && { flexDirection: 'column', alignItems: 'flex-start' }]}>
                        <TicketSoldDonut progress={progress} />
                        <View style={styles.salesStats}>
                          <View>
                            <Text style={styles.salesVal}>₹{(event.totalRevenue || 0).toLocaleString('en-IN')}</Text>
                            <Text style={styles.salesLabel}>Total Revenue</Text>
                          </View>
                          <View>
                            <Text style={styles.salesVal}>{soldSeats} / {totalSeats}</Text>
                            <Text style={styles.salesLabel}>Tickets Sold</Text>
                          </View>
                        </View>
                      </View>
                      <View style={styles.ticketTypesList}>
                        {event.ticketTypes.map((ticket) => (
                          <View key={ticket.name} style={styles.ticketItem}>
                            <View style={styles.ticketHeader}>
                              <Text style={styles.ticketName}>{ticket.name}</Text>
                              <Text style={styles.ticketSold}>{ticket.soldSeats} / {ticket.totalSeats}</Text>
                            </View>
                            <View style={styles.ticketProgressBg}>
                              <View style={[styles.ticketProgressFill, { width: `${ticket.totalSeats ? (ticket.soldSeats / ticket.totalSeats) * 100 : 0}%` }]} />
                            </View>
                            <Text style={styles.ticketRevenue}>₹{(ticket.soldSeats * ticket.price).toLocaleString('en-IN')} earned</Text>
                          </View>
                        ))}
                      </View>
                    </View>
                  </View>
                </View>

                <View style={isLarge ? { flex: 1, marginLeft: 24 } : {}}>
                  <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Controls</Text>
                    <View style={styles.controlsRow}>
                      <ControlButton icon="download" label="Attendees" onPress={() => Alert.alert('Attendee export', 'Attendee export is not available yet in the mobile client.')} />
                      <ControlButton
                        icon={event.status === 'published' ? 'pause-circle' : 'play-circle'}
                        label={event.status === 'published' ? 'Pause Sales' : 'Resume Sales'}
                        warning
                        onPress={() => void handleToggleSales()}
                      />
                      <ControlButton icon="trash-2" label="Cancel" danger onPress={() => void handleCancelEvent()} />
                    </View>
                    {isSaving ? <Text style={styles.stateHint}>Updating event...</Text> : null}
                  </View>

                  <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Event Details</Text>
                    <View style={styles.chartCard}>
                      <Text style={styles.description}>{event.description || 'No description added yet.'}</Text>
                      <Text style={styles.metaLine}>Category: {event.category}</Text>
                      <Text style={styles.metaLine}>City: {event.city}</Text>
                      <Text style={styles.metaLine}>Dress code: {event.dresscode || 'Not specified'}</Text>
                    </View>
                  </View>

                  {event.reviews.length > 0 ? (
                    <View style={styles.section}>
                      <Text style={styles.sectionTitle}>Event Feedback</Text>
                      {event.reviews.slice(0, 2).map((review) => (
                        <ReviewCard key={review.id} review={review} />
                      ))}
                    </View>
                  ) : null}
                </View>
              </View>
            )}
          </View>
        </ResponsiveContainer>
      </ScrollView>
    </View>
  );
}

const ControlButton = ({
  icon,
  label,
  warning,
  danger,
  onPress,
}: {
  icon: keyof typeof Feather.glyphMap;
  label: string;
  warning?: boolean;
  danger?: boolean;
  onPress: () => void;
}) => (
  <TouchableOpacity
    style={[
      styles.controlBtn,
      warning && { borderColor: Colors.warning },
      danger && { borderColor: Colors.error },
    ]}
    onPress={onPress}
  >
    <Feather name={icon} size={20} color={danger ? Colors.error : warning ? Colors.warning : Colors.accent} />
    <Text
      style={[
        styles.controlText,
        warning && { color: Colors.warning },
        danger && { color: Colors.error },
      ]}
    >
      {label}
    </Text>
  </TouchableOpacity>
);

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
    marginBottom: 16,
  },
  title: {
    color: 'white',
    fontSize: 24,
    fontFamily: 'Outfit_700Bold',
    marginBottom: 6,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  infoText: {
    color: Colors.textSecondary,
    fontSize: 14,
  },
  venueRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 24,
    backgroundColor: 'rgba(230, 81, 0, 0.05)',
    padding: 12,
    borderRadius: 12,
  },
  venueText: {
    color: 'white',
    fontSize: 14,
    fontFamily: 'Inter_600SemiBold',
  },
  section: {
    marginBottom: 32,
  },
  sectionTitle: {
    color: 'white',
    fontSize: 18,
    fontFamily: 'Outfit_700Bold',
    marginBottom: 16,
  },
  salesCard: {
    backgroundColor: Colors.surface,
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  salesSummary: {
    flexDirection: 'row',
    gap: 24,
    alignItems: 'center',
    marginBottom: 24,
    paddingBottom: 24,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  donutContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  donutOverlay: {
    position: 'absolute',
    alignItems: 'center',
  },
  donutVal: {
    color: 'white',
    fontSize: 22,
    fontFamily: 'Outfit_700Bold',
  },
  donutLabel: {
    color: Colors.textMuted,
    fontSize: 10,
    textTransform: 'uppercase',
    fontFamily: 'Inter_700Bold',
  },
  salesStats: {
    flex: 1,
    gap: 16,
  },
  salesVal: {
    color: 'white',
    fontSize: 18,
    fontFamily: 'Outfit_700Bold',
  },
  salesLabel: {
    color: Colors.textSecondary,
    fontSize: 12,
    marginTop: 2,
  },
  ticketTypesList: {
    gap: 16,
  },
  ticketItem: {
    gap: 8,
  },
  ticketHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  ticketName: {
    color: 'white',
    fontSize: 14,
    fontFamily: 'Inter_600SemiBold',
  },
  ticketSold: {
    color: Colors.textSecondary,
    fontSize: 13,
  },
  ticketProgressBg: {
    height: 6,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 3,
  },
  ticketProgressFill: {
    height: '100%',
    backgroundColor: Colors.accent,
    borderRadius: 3,
  },
  ticketRevenue: {
    color: Colors.textMuted,
    fontSize: 11,
    textAlign: 'right',
  },
  chartCard: {
    backgroundColor: Colors.surface,
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  controlsRow: {
    flexDirection: 'row',
    gap: 12,
  },
  controlBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
    gap: 6,
    backgroundColor: Colors.surface,
  },
  controlText: {
    color: Colors.accent,
    fontSize: 12,
    fontFamily: 'Inter_600SemiBold',
  },
  stateHint: {
    color: Colors.textSecondary,
    fontSize: 12,
    marginTop: 10,
  },
  description: {
    color: Colors.textSecondary,
    fontSize: 14,
    lineHeight: 22,
    marginBottom: 12,
  },
  metaLine: {
    color: 'white',
    fontSize: 13,
    marginBottom: 6,
  },
  desktopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
});
