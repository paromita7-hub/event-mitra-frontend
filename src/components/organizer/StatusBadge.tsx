import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors } from '../../constants/colors';

interface StatusBadgeProps {
  status: string;
  size?: 'sm' | 'md';
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, size = 'md' }) => {
  const getStatusConfig = (s: string) => {
    const norm = s.toLowerCase();
    if (norm.includes('active') || norm.includes('confirmed') || norm.includes('paid') || norm.includes('approved') || norm.includes('completed')) {
      return { bg: 'rgba(52, 199, 89, 0.15)', text: '#00E676' }; // Brighter Green
    }
    if (norm.includes('inactive') || norm.includes('draft') || norm.includes('closed') || norm.includes('grey')) {
      return { bg: 'rgba(155, 163, 184, 0.1)', text: Colors.textSecondary };
    }
    if (norm.includes('review') || norm.includes('pending') || norm.includes('processing') || norm.includes('amber')) {
      return { bg: 'rgba(255, 159, 10, 0.1)', text: Colors.warning };
    }
    if (norm.includes('cancelled') || norm.includes('failed') || norm.includes('red')) {
      return { bg: 'rgba(255, 59, 48, 0.1)', text: Colors.error };
    }
    if (norm.includes('published') || norm.includes('upcoming') || norm.includes('blue')) {
      return { bg: 'rgba(91, 141, 239, 0.1)', text: Colors.accentBlue };
    }
    return { bg: Colors.surfaceHigh, text: Colors.textSecondary };
  };

  const { bg, text } = getStatusConfig(status);

  return (
    <View style={[styles.badge, { backgroundColor: bg }, size === 'sm' && styles.badgeSm]}>
      <Text 
        style={[styles.text, { color: text }, size === 'sm' && styles.textSm]}
        numberOfLines={1}
      >
        {status}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 100,
    alignSelf: 'flex-start',
    flexShrink: 1,
  },
  badgeSm: {
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  text: {
    fontSize: 12,
    fontFamily: 'Inter_600SemiBold',
    textTransform: 'capitalize',
    color: 'white',
  },
  textSm: {
    fontSize: 10,
  },
});
