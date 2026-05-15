import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import Svg, { Path, Circle } from 'react-native-svg';
import { Colors } from '../constants/colors';

interface EmptyStateProps {
  title: string;
  message: string;
  buttonLabel?: string;
  onPress?: () => void;
  type?: 'wishlist' | 'bookings' | 'tickets';
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title,
  message,
  buttonLabel,
  onPress,
  type = 'wishlist'
}) => {
  const renderIcon = () => {
    switch (type) {
      case 'wishlist':
        return (
          <Svg width="120" height="120" viewBox="0 0 24 24" fill="none" stroke={Colors.accent} strokeWidth="1" strokeLinecap="round" strokeLinejoin="round">
            <Path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l8.72-8.72 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
            <Path d="M12 5.67l1.06 1.06M12 5.67L10.94 6.73" strokeOpacity="0.5" />
          </Svg>
        );
      case 'bookings':
        return (
          <Svg width="120" height="120" viewBox="0 0 24 24" fill="none" stroke={Colors.accent} strokeWidth="1" strokeLinecap="round" strokeLinejoin="round">
            <Path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" />
            <Path d="M17 21v-8H7v8" />
            <Path d="M7 3v5h8" />
          </Svg>
        );
      case 'tickets':
        return (
          <Svg width="120" height="120" viewBox="0 0 24 24" fill="none" stroke={Colors.accent} strokeWidth="1" strokeLinecap="round" strokeLinejoin="round">
            <Path d="M3 7V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v2" />
            <Path d="M3 17v2a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-2" />
            <Path d="M3 12h1" />
            <Path d="M20 12h1" />
            <Circle cx="12" cy="12" r="3" />
          </Svg>
        );
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.iconWrapper}>{renderIcon()}</View>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.message}>{message}</Text>
      {buttonLabel && (
        <TouchableOpacity style={styles.button} onPress={onPress}>
          <Text style={styles.buttonText}>{buttonLabel}</Text>
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
    marginTop: 60,
  },
  iconWrapper: {
    marginBottom: 24,
    opacity: 0.6,
  },
  title: {
    color: Colors.textPrimary,
    fontSize: 22,
    fontFamily: 'Outfit_700Bold',
    textAlign: 'center',
    marginBottom: 12,
  },
  message: {
    color: Colors.textSecondary,
    fontSize: 16,
    fontFamily: 'Inter_400Regular',
    textAlign: 'center',
    marginBottom: 32,
    lineHeight: 22,
  },
  button: {
    backgroundColor: Colors.accent,
    paddingHorizontal: 32,
    paddingVertical: 14,
    borderRadius: 100,
  },
  buttonText: {
    color: Colors.bg,
    fontSize: 16,
    fontFamily: 'Inter_600SemiBold',
  },
});
