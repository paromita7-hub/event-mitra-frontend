import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, useWindowDimensions } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { Colors } from '../../constants/colors';
import { VenueListing } from '../../constants/organizerDummyData';
import { StatusBadge } from './StatusBadge';
import { useResponsive } from '../../hooks/useResponsive';

interface VenueListingCardProps {
  venue: VenueListing;
  onPress?: (id: string) => void;
  onEdit?: (id: string) => void;
  mini?: boolean;
}

export const VenueListingCard: React.FC<VenueListingCardProps> = ({ 
  venue, onPress, onEdit, mini = false 
}) => {
  const { width: SCREEN_WIDTH } = useWindowDimensions();
  const { isLarge, isMedium } = useResponsive();
  
  const miniCardWidth = isLarge 
    ? 300 
    : isMedium 
      ? 280 
      : SCREEN_WIDTH * 0.7; 

  return (
    <TouchableOpacity 
      style={[styles.card, mini && { width: miniCardWidth, marginRight: 16, marginBottom: 0 }]} 
      onPress={() => onPress?.(venue.id)}
      activeOpacity={0.8}
    >
      <View style={styles.imageContainer}>
        <Image source={{ uri: venue.coverImage }} style={styles.image} />
        <View style={styles.badgeOverlay}>
          <StatusBadge status={venue.status} size="sm" />
        </View>
      </View>

      <View style={styles.content}>
        <Text style={styles.name} numberOfLines={1}>{venue.name}</Text>
        {venue.status === 'Rejected' && venue.rejectionReason ? (
          <Text style={styles.rejectionReason}>Reason: {venue.rejectionReason}</Text>
        ) : null}

        {mini ? (
          <View style={styles.miniStats}>
            <Text style={[styles.miniStatsText, { flex: 1 }]} numberOfLines={1}>
              {venue.totalBookings} bookings this month
            </Text>
            <View style={[styles.ratingRow, { marginLeft: 8 }]}>
              <Feather name="star" size={12} color={Colors.warning} />
              <Text style={styles.ratingText}>{venue.rating}</Text>
            </View>
          </View>
        ) : (
          <>
            <View style={styles.locationRow}>
              <Feather name="map-pin" size={14} color={Colors.textSecondary} />
              <Text style={styles.locationText}>{venue.city}</Text>
            </View>

            <View style={styles.statsGrid}>
              <View style={styles.statItem}>
                <Feather name="users" size={12} color={Colors.textSecondary} />
                <Text style={styles.statText}>{venue.capacity}</Text>
              </View>
              <View style={styles.dot} />
              <Text style={styles.statText}>₹{venue.pricePerEvent.toLocaleString()}/event</Text>
              <View style={styles.dot} />
              <View style={styles.statItem}>
                <Feather name="star" size={12} color={Colors.warning} />
                <Text style={styles.statText}>{venue.rating}</Text>
              </View>
            </View>

            <View style={styles.footer}>
              <Text style={styles.totalBookings}>{venue.totalBookings} bookings total</Text>
              <TouchableOpacity 
                style={styles.editBtn} 
                onPress={() => onEdit?.(venue.id)}
              >
                <Feather name="edit-2" size={16} color={Colors.accent} />
              </TouchableOpacity>
            </View>
          </>
        )}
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
  name: {
    color: 'white',
    fontSize: 18,
    fontFamily: 'Outfit_600SemiBold',
    marginBottom: 6,
  },
  rejectionReason: {
    color: Colors.warning,
    fontSize: 12,
    marginBottom: 6,
    fontFamily: 'Inter_400Regular',
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 12,
  },
  locationText: {
    color: Colors.textSecondary,
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
  },
  statsGrid: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 16,
    flexWrap: 'wrap',
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  statText: {
    color: 'white',
    fontSize: 13,
    fontFamily: 'Inter_500Medium',
  },
  dot: {
    width: 3,
    height: 3,
    borderRadius: 2,
    backgroundColor: Colors.textMuted,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    paddingTop: 12,
  },
  totalBookings: {
    color: Colors.textSecondary,
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
  },
  editBtn: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: 'rgba(230, 81, 0, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  miniStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 4,
  },
  miniStatsText: {
    color: Colors.textSecondary,
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  ratingText: {
    color: 'white',
    fontSize: 12,
    fontFamily: 'Inter_600SemiBold',
  },
});
