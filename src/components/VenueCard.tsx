import React from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity, useWindowDimensions, Platform } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Feather } from '@expo/vector-icons';
import { Colors } from '../constants/colors';
import { StarRating } from './StarRating';
import { Badge } from './Badge';
import { CustomerVenue } from '../types/customer';

interface VenueCardProps {
  venue: CustomerVenue;
  onPress?: () => void;
  isWishlisted?: boolean;
  onToggleWishlist?: () => void;
}

export const VenueCard: React.FC<VenueCardProps> = ({
  venue,
  onPress,
  isWishlisted = false,
  onToggleWishlist,
}) => {
  const { width } = useWindowDimensions();
  const CARD_WIDTH = width > 600 ? 300 : width * 0.72; // Responsive width

  return (
    <TouchableOpacity 
      style={[styles.container, { width: CARD_WIDTH }]} 
      activeOpacity={0.9} 
      onPress={onPress}
    >
      <View style={styles.imageContainer}>
        <Image source={{ uri: venue.coverImage }} style={styles.image} />
        <LinearGradient
          colors={['transparent', 'rgba(10, 15, 30, 0.9)']}
          style={styles.gradient}
        />
        
        <View style={styles.cityTag}>
          <Text style={styles.cityText}>{venue.city}</Text>
        </View>

        <TouchableOpacity style={styles.wishlistBtn} onPress={onToggleWishlist}>
          <Feather name="heart" size={18} color={isWishlisted ? Colors.accent : 'white'} />
        </TouchableOpacity>

        {venue.isTopPick && (
          <View style={styles.topPickBadge}>
            <Badge label="Top Pick" type="accent" />
          </View>
        )}
      </View>

      <View style={styles.content}>
        <Text style={styles.organizer}>{venue.organizerName}</Text>
        <Text style={styles.name} numberOfLines={1}>{venue.name}</Text>
        
        <View style={styles.footer}>
          <StarRating rating={venue.rating} size={12} showText />
          <View style={styles.priceContainer}>
            <Text style={styles.priceLabel}>From </Text>
            <Text style={styles.priceAmount}>₹{venue.pricePerEvent.toLocaleString('en-IN')}</Text>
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
    marginBottom: 10,
    overflow: Platform.OS === 'ios' ? 'visible' : 'hidden', // Allow shadows on iOS
    // Floating effect
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.4,
        shadowRadius: 10,
      },
      android: {
        elevation: 10,
      },
      web: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.4,
        shadowRadius: 10,
      }
    }),
  },
  imageContainer: {
    height: 160,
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
  cityTag: {
    position: 'absolute',
    top: 12,
    left: 12,
    backgroundColor: 'rgba(0,0,0,0.6)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  cityText: {
    color: 'white',
    fontSize: 10,
    fontFamily: 'Inter_700Bold',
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
  topPickBadge: {
    position: 'absolute',
    bottom: 12,
    left: 12,
  },
  content: {
    padding: 16,
    backgroundColor: Colors.surface,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  organizer: {
    color: Colors.accent,
    fontSize: 10,
    fontFamily: 'Inter_700Bold',
    textTransform: 'uppercase',
    marginBottom: 4,
    letterSpacing: 0.5,
  },
  name: {
    color: Colors.textPrimary,
    fontSize: 16,
    fontFamily: 'Outfit_700Bold',
    marginBottom: 10,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  priceLabel: {
    color: Colors.textSecondary,
    fontSize: 10,
    fontFamily: 'Inter_400Regular',
  },
  priceAmount: {
    color: 'white',
    fontSize: 14,
    fontFamily: 'Inter_700Bold', // Slightly less extreme than 900 for better rendering
  },
});
