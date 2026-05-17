import React from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity, useWindowDimensions, Platform } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Feather } from '@expo/vector-icons';
import { Colors } from '../constants/colors';
import { CustomerEvent } from '../types/customer';
import { formatShortDate } from '../utils/format';

interface EventCardProps {
  event: CustomerEvent;
  onPress?: () => void;
  isWishlisted?: boolean;
  onToggleWishlist?: () => void;
}

export const EventCard: React.FC<EventCardProps> = ({
  event,
  onPress,
  isWishlisted = false,
  onToggleWishlist,
}) => {
  const { width } = useWindowDimensions();
  const CARD_WIDTH = width > 600 ? 340 : width * 0.8;
  const formattedDate = formatShortDate(event.rawDate || event.date);
  const dateParts = formattedDate.split(' ').filter(Boolean);
  const day = dateParts[0] || '--';
  const month = (dateParts[1] || '').replace(',', '');

  return (
    <TouchableOpacity 
      style={[styles.container, { width: CARD_WIDTH }]} 
      activeOpacity={0.9} 
      onPress={onPress}
    >
      <View style={styles.imageContainer}>
        <Image source={{ uri: event.coverImage }} style={styles.image} />
        <LinearGradient
          colors={['rgba(10, 15, 30, 0.2)', 'rgba(10, 15, 30, 0.9)']}
          style={styles.gradient}
        />
        
        <View style={styles.dateBadge}>
          <Text style={styles.dateText}>{day}</Text>
          <Text style={styles.monthText}>{month || 'TBA'}</Text>
        </View>

        <TouchableOpacity style={styles.wishlistBtn} onPress={onToggleWishlist}>
          <Feather name="heart" size={18} color={isWishlisted ? Colors.accent : 'white'} />
        </TouchableOpacity>

        <View style={styles.categoryTag}>
          <Text style={styles.categoryText}>{event.category}</Text>
        </View>
      </View>

      <View style={styles.content}>
        <Text style={styles.title} numberOfLines={1}>{event.title}</Text>
        <View style={styles.footer}>
          <Text style={styles.location} numberOfLines={1}>{event.venue} • {event.city}</Text>
          <View style={styles.priceContainer}>
            <Text style={styles.pricePrefix}>From </Text>
            <Text style={styles.amount}>₹{event.ticketTypes[0]?.price ?? 0}</Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.surface,
    borderRadius: 20,
    marginRight: 16,
    marginBottom: 12,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.5,
        shadowRadius: 12,
      },
      android: {
        elevation: 12,
      },
      web: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.5,
        shadowRadius: 12,
      }
    }),
  },
  imageContainer: {
    height: 180,
    width: '100%',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    overflow: 'hidden',
  },
  image: {
    ...StyleSheet.absoluteFillObject,
  },
  gradient: {
    ...StyleSheet.absoluteFillObject,
  },
  dateBadge: {
    position: 'absolute',
    top: 12,
    left: 12,
    backgroundColor: 'white',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  dateText: {
    color: Colors.bg,
    fontSize: 18,
    fontFamily: 'Outfit_700Bold',
  },
  monthText: {
    color: Colors.bg,
    fontSize: 10,
    fontFamily: 'Inter_700Bold',
    textTransform: 'uppercase',
  },
  categoryTag: {
    position: 'absolute',
    bottom: 12,
    left: 12,
    backgroundColor: Colors.accent,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  categoryText: {
    color: 'white',
    fontSize: 10,
    fontFamily: 'Inter_800ExtraBold',
  },
  wishlistBtn: {
    position: 'absolute',
    top: 12,
    right: 12,
    backgroundColor: 'rgba(0,0,0,0.3)',
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  content: {
    padding: 16,
  },
  title: {
    color: 'white',
    fontSize: 18,
    fontFamily: 'Outfit_700Bold',
    marginBottom: 6,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  location: {
    color: Colors.textSecondary,
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
    flex: 1,
    marginRight: 10,
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  pricePrefix: {
    color: Colors.textMuted,
    fontSize: 10,
    fontFamily: 'Inter_400Regular',
  },
  amount: {
    color: Colors.accent,
    fontSize: 16,
    fontFamily: 'Outfit_700Bold',
  },
});
