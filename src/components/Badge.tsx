import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors } from '../constants/colors';

interface BadgeProps {
  label: string;
  type?: 'accent' | 'success' | 'warning' | 'error' | 'surface';
}

export const Badge: React.FC<BadgeProps> = ({ label, type = 'accent' }) => {
  const getColors = () => {
    switch (type) {
      case 'success': return { bg: 'rgba(52, 199, 89, 0.2)', text: Colors.success };
      case 'warning': return { bg: 'rgba(255, 159, 10, 0.2)', text: Colors.warning };
      case 'error': return { bg: 'rgba(255, 59, 48, 0.2)', text: Colors.error };
      case 'surface': return { bg: Colors.surfaceHigh, text: Colors.textSecondary };
      default: return { bg: Colors.accent, text: Colors.bg };
    }
  };

  const colors = getColors();

  return (
    <View style={[styles.container, { backgroundColor: colors.bg }]}>
      <Text style={[styles.text, { color: colors.text }]}>{label}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    alignSelf: 'flex-start',
  },
  text: {
    fontSize: 10,
    fontFamily: 'Inter_600SemiBold',
    textTransform: 'uppercase',
  },
});
