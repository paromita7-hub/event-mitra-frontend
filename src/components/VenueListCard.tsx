import React from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity, Platform, useWindowDimensions } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { Colors } from '../constants/colors';
import { StarRating } from './StarRating';
import { Badge } from './Badge';
import { CustomerVenue } from '../types/customer';

interface VenueListCardProps {
  venue: CustomerVenue;
  onPress?: () => void;
  highlighted?: boolean;
  isWishlisted?: boolean;
  onToggleWishlist?: () => void;
}

export const VenueListCard: React.FC<VenueListCardProps> = ({ 
  venue, 
  onPress, 
  highlighted = false,
  isWishlisted = false,
  onToggleWishlist,
}) => {
  const { width } = useWindowDimensions();
  const isTablet = width > 768;

  return (
    <TouchableOpacity 
      style={[
        styles.container, 
        highlighted && styles.highlighted,
        isTablet && styles.tabletContainer
      ]} 
      activeOpacity={0.9} 
      onPress={onPress}
    >
      <View style={styles.imageWrapper}>
        <Image source={{ uri: venue.coverImage }} style={styles.image} />
        {venue.isTopPick && (
          <View style={styles.topPickLabel}>
            <Badge label="Top Pick" type="accent" />
          </View>
        )}
      </View>
      
      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.location}>{venue.city}</Text>
          <TouchableOpacity style={styles.heartBtn} onPress={onToggleWishlist}>
            <Feather name="heart" size={16} color={isWishlisted ? Colors.accent : 'white'} />
          </TouchableOpacity>
        </View>

        <Text style={styles.name} numberOfLines={2}>{venue.name} by {venue.organizerName}</Text>
        
        <View style={styles.tags}>
          <View style={styles.tag}><Text style={styles.tagText}>{venue.capacity} guests</Text></View>
          <View style={styles.tag}><Text style={styles.tagText}>{venue.eventTypes[0] || 'Event'}</Text></View>
        </View>

        <View style={styles.footer}>
          <View style={styles.ratingWrapper}>
            <StarRating rating={venue.rating} count={venue.reviewCount} size={11} />
          </View>
          <View style={styles.priceBox}>
            <Text style={styles.priceLabel}>From </Text>
            <Text style={styles.amount}>₹{venue.pricePerEvent.toLocaleString('en-IN')}</Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: Colors.surface,
    borderRadius: 20,
    marginBottom: 16,
    padding: 12,
    minHeight: 140, // Ensure a stable minimum height
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 6,
      },
      android: {
        elevation: 6,
      },
      web: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 6,
      }
    }),
  },
  tabletContainer: {
    maxWidth: 600,
    alignSelf: 'center',
    width: '100%',
  },
  highlighted: {
    borderWidth: 1.5,
    borderColor: Colors.accent,
    backgroundColor: Colors.surfaceHigh,
  },
  imageWrapper: {
    width: 110,
    height: 116, // Adjusted slightly for better ratio in row
  },
  image: {
    width: '100%',
    height: '100%',
    borderRadius: 16,
  },
  topPickLabel: {
    position: 'absolute',
    top: -8,
    left: -8,
  },
  content: {
    flex: 1,
    marginLeft: 16,
    justifyContent: 'space-between', // Changed from center to space-between for better vertical distribution
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 2,
  },
  location: {
    color: Colors.textSecondary,
    fontSize: 10,
    fontFamily: 'Inter_700Bold',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  heartBtn: {
    padding: 4,
  },
  name: {
    color: 'white',
    fontSize: 16,
    fontFamily: 'Outfit_700Bold',
    marginBottom: 4,
  },
  tags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 4,
  },
  tag: {
    backgroundColor: 'rgba(255,255,255,0.08)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    marginRight: 6,
    marginBottom: 4, // Handle wrapping
  },
  tagText: {
    color: Colors.textSecondary,
    fontSize: 10,
    fontFamily: 'Inter_600SemiBold',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center', // Changed from space-between to flex-end/center combo if needed
    flexWrap: 'wrap', // Allow wrapping on very small screens
    marginTop: 4,
  },
  ratingWrapper: {
    flexShrink: 1,
    marginRight: 8,
  },
  priceBox: {
    flexDirection: 'row',
    alignItems: 'center', // Reliable alignment for Android
    backgroundColor: 'rgba(230, 81, 0, 0.1)', // Subtle highlight background
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  priceLabel: {
    color: Colors.textSecondary,
    fontSize: 10,
    fontFamily: 'Inter_600SemiBold',
  },
  amount: {
    color: Colors.accent, // Changed to accent color for better hierarchy
    fontSize: 14,
    fontFamily: 'Inter_800ExtraBold',
  },
});
