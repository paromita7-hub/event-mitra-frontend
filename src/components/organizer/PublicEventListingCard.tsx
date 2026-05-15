import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { Colors } from '../../constants/colors';
import { PublicEventListing } from '../../constants/organizerDummyData';
import { StatusBadge } from './StatusBadge';

interface PublicEventListingCardProps {
  event: PublicEventListing;
  onPress?: (id: string) => void;
  onEdit?: (id: string) => void;
}

export const PublicEventListingCard: React.FC<PublicEventListingCardProps> = ({ 
  event, onPress, onEdit 
}) => {
  const totalSeats = event.ticketTypes.reduce((sum, t) => sum + t.totalSeats, 0);
  const soldSeats = event.ticketTypes.reduce((sum, t) => sum + t.soldSeats, 0);
  const progress = totalSeats > 0 ? (soldSeats / totalSeats) : 0;

  return (
    <TouchableOpacity 
      style={styles.card} 
      onPress={() => onPress?.(event.id)}
      activeOpacity={0.8}
    >
      <View style={styles.imageContainer}>
        <Image source={{ uri: event.coverImage }} style={styles.image} />
        <View style={styles.badgeOverlay}>
          <StatusBadge status={event.status} size="sm" />
        </View>
      </View>

      <View style={styles.content}>
        <View style={styles.header}>
          <View style={{ flex: 1 }}>
            <Text style={styles.title} numberOfLines={1}>{event.title}</Text>
            <View style={styles.infoRow}>
              <Feather name="calendar" size={14} color={Colors.textSecondary} />
              <Text style={styles.infoText}>{event.date} · {event.time}</Text>
            </View>
          </View>
          <TouchableOpacity 
            style={styles.editBtn} 
            onPress={() => onEdit?.(event.id)}
          >
            <Feather name="edit-2" size={16} color={Colors.accent} />
          </TouchableOpacity>
        </View>

        <View style={styles.venueRow}>
          <Feather name="map-pin" size={14} color={Colors.textSecondary} />
          <Text style={styles.venueText}>{event.venue}</Text>
        </View>

        <View style={styles.progressSection}>
          <View style={styles.progressHeader}>
            <Text style={styles.progressLabel}>Tickets Sold</Text>
            <Text style={styles.progressValue}>{soldSeats} / {totalSeats}</Text>
          </View>
          <View style={styles.progressBarBg}>
            <View style={[styles.progressBarFill, { width: `${progress * 100}%` }]} />
          </View>
        </View>

        <View style={styles.footer}>
          <Text style={styles.revenueLabel}>Revenue Earned</Text>
          <Text style={styles.revenueValue}>₹{event.totalRevenue.toLocaleString()}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.surface,
    borderRadius: 20,
    overflow: 'hidden',
    marginBottom: 20,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  imageContainer: {
    height: 140,
    width: '100%',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  badgeOverlay: {
    position: 'absolute',
    top: 12,
    right: 12,
  },
  content: {
    padding: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  title: {
    color: 'white',
    fontSize: 18,
    fontFamily: 'Outfit_600SemiBold',
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 4,
  },
  infoText: {
    color: Colors.textSecondary,
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
  },
  venueRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 16,
  },
  venueText: {
    color: Colors.textSecondary,
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
  },
  progressSection: {
    marginBottom: 16,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  progressLabel: {
    color: Colors.textSecondary,
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
  },
  progressValue: {
    color: 'white',
    fontSize: 12,
    fontFamily: 'Inter_600SemiBold',
  },
  progressBarBg: {
    height: 6,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: Colors.accent,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    paddingTop: 12,
  },
  revenueLabel: {
    color: Colors.textSecondary,
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
  },
  revenueValue: {
    color: Colors.accent,
    fontSize: 16,
    fontFamily: 'Outfit_700Bold',
  },
  editBtn: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: 'rgba(230, 81, 0, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
});
