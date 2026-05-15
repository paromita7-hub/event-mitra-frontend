import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, { useAnimatedStyle, withSpring } from 'react-native-reanimated';
import { Colors } from '../../constants/colors';

interface PasswordStrengthProps {
  password?: string;
}

export const PasswordStrength: React.FC<PasswordStrengthProps> = ({ password = '' }) => {
  const getStrength = (p: string) => {
    if (!p) return 0;
    if (p.length < 6) return 1;
    
    let score = 2;
    if (p.length >= 8) score++;
    if (/[A-Z]/.test(p) && /[0-9]/.test(p)) score++;
    if (/[!@#$%^&*]/.test(p)) score = 4;
    
    return score;
  };

  const strength = getStrength(password);
  
  const getConfig = (s: number) => {
    switch (s) {
      case 1: return { color: Colors.error, label: 'Weak', width: '25%' };
      case 2: return { color: '#FFA500', label: 'Fair', width: '50%' };
      case 3: return { color: Colors.accentBlue, label: 'Good', width: '75%' };
      case 4: return { color: Colors.success, label: 'Strong', width: '100%' };
      default: return { color: 'transparent', label: '', width: '0%' };
    }
  };

  const config = getConfig(strength);

  const barStyle = useAnimatedStyle(() => ({
    width: withSpring(config.width as any),
    backgroundColor: withSpring(config.color as string),
  }));

  if (strength === 0) return null;

  return (
    <View style={styles.container}>
      <View style={styles.barContainer}>
        <View style={styles.backgroundBar} />
        <Animated.View style={[styles.filledBar, barStyle]} />
      </View>
      <Text style={[styles.label, { color: config.color }]}>{config.label}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    marginTop: -8, // Pull closer to password input
  },
  barContainer: {
    flex: 1,
    height: 4,
    marginRight: 10,
    justifyContent: 'center',
  },
  backgroundBar: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: Colors.surfaceHigh,
    borderRadius: 2,
  },
  filledBar: {
    height: '100%',
    borderRadius: 2,
  },
  label: {
    fontFamily: 'Inter_500Medium',
    fontSize: 12,
    textAlign: 'right',
    minWidth: 45,
  },
});
