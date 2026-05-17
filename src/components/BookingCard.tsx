import React from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity } from 'react-native';
import { Feather, Ionicons } from '@expo/vector-icons';
import { Colors } from '../constants/colors';
import { Badge } from './Badge';
import { CustomerBooking } from '../types/customer';

interface BookingCardProps {
  booking: CustomerBooking;
  onViewDetails?: () => void;
}

export const BookingCard: React.FC<BookingCardProps> = ({ booking, onViewDetails }) => {
  const getStatusType = () => {
    switch (booking.status) {
      case 'confirmed': return 'success';
      case 'pending_approval': return 'warning';
      case 'completed': return 'surface';
      case 'cancelled': return 'error';
      default: return 'surface';
    }
  };

  const getStatusLabel = () => {
    switch (booking.status) {
      case 'pending_approval':
        return 'Awaiting Confirmation';
      case 'confirmed':
        return 'Confirmed';
      case 'completed':
        return 'Completed';
      case 'cancelled':
        return 'Cancelled';
      default:
        return booking.status;
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.top}>
        <Image 
          source={{ uri: booking.venueCoverImage || 'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?w=400&q=80' }} 
          style={styles.image} 
        />
        <View style={styles.content}>
          <Text style={styles.eventType}>{booking.eventType}</Text>
          <Text style={styles.venueName} numberOfLines={1}>{booking.venueName}</Text>
          
          <View style={styles.detailRow}>
            <Feather name="calendar" size={12} color={Colors.accent} />
            <Text style={styles.detailText}>{booking.date}</Text>
          </View>
          
          <View style={styles.detailRow}>
            <Ionicons name="location-outline" size={12} color={Colors.textSecondary} />
            <Text style={styles.detailText}>{booking.venueCity}</Text>
          </View>
        </View>
      </View>
      
      <View style={styles.footer}>
        <Badge label={getStatusLabel()} type={getStatusType()} />
        <TouchableOpacity onPress={onViewDetails} disabled={!onViewDetails}>
          <Text style={styles.actionText}>View Details</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  top: {
    flexDirection: 'row',
  },
  image: {
    width: 80,
    height: 80,
    borderRadius: 12,
  },
  content: {
    flex: 1,
    marginLeft: 12,
  },
  eventType: {
    color: Colors.accent,
    fontSize: 10,
    fontFamily: 'Inter_700Bold',
    textTransform: 'uppercase',
  },
  venueName: {
    color: 'white',
    fontSize: 16,
    fontFamily: 'Outfit_600SemiBold',
    marginVertical: 4,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 2,
  },
  detailText: {
    color: Colors.textSecondary,
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
    marginLeft: 6,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.05)',
  },
  actionText: {
    color: Colors.textSecondary,
    fontSize: 12,
    fontFamily: 'Inter_600SemiBold',
  },
});
