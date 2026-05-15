import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../constants/colors';

interface StarRatingProps {
  rating: number;
  count?: number;
  size?: number;
  showText?: boolean;
}

export const StarRating: React.FC<StarRatingProps> = ({ 
  rating, 
  count, 
  size = 14, 
  showText = true 
}) => {
  return (
    <View style={[styles.container, { flexShrink: 1 }]}>
      <View style={styles.stars}>
        {[1, 2, 3, 4, 5].map((s) => (
          <Ionicons
            key={s}
            name={s <= Math.floor(rating) ? "star" : s - rating < 1 ? "star-half" : "star-outline"}
            size={size}
            color={Colors.accent}
          />
        ))}
      </View>
      {showText && (
        <Text style={styles.text}>
          {rating.toFixed(1)} {count !== undefined && <Text style={styles.count}>({count})</Text>}
        </Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  stars: {
    flexDirection: 'row',
    marginRight: 6,
  },
  text: {
    color: Colors.textPrimary,
    fontSize: 12,
    fontFamily: 'Inter_600SemiBold',
  },
  count: {
    color: Colors.textSecondary,
    fontFamily: 'Inter_400Regular',
    textDecorationLine: 'underline',
  },
});
