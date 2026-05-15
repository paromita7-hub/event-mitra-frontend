import React, { useEffect } from 'react';
import { View, Text, StyleSheet, useWindowDimensions } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { Colors } from '../../constants/colors';
import Animated, { useSharedValue, useAnimatedStyle, withSpring, withDelay } from 'react-native-reanimated';
import { useResponsive } from '../../hooks/useResponsive';

interface DashboardStatCardProps {
  icon: keyof typeof Feather.glyphMap;
  value: string;
  label: string;
  trend?: string;
  trendUp?: boolean;
}

export const DashboardStatCard: React.FC<DashboardStatCardProps> = ({ icon, value, label, trend, trendUp }) => {
  const opacity = useSharedValue(0);
  const translateY = useSharedValue(20);

  useEffect(() => {
    opacity.value = withDelay(100, withSpring(1));
    translateY.value = withDelay(100, withSpring(0));
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateY: translateY.value }],
  }));

  const { width: SCREEN_WIDTH } = useWindowDimensions();
  const { isLarge, isMedium } = useResponsive();
  
  const cardWidth = isLarge 
    ? 240 
    : isMedium 
      ? 200 
      : Math.max((SCREEN_WIDTH - 52) / 2.2, 140); 

  return (
    <Animated.View style={[styles.container, animatedStyle, { width: cardWidth }]}>
      <View style={styles.iconContainer}>
        <Feather name={icon} size={24} color={Colors.accent} />
      </View>
      <Text style={styles.valueText}>{value}</Text>
      <Text style={styles.labelText}>{label}</Text>
      {trend && (
        <View style={styles.trendRow}>
          <Feather 
            name={trendUp ? 'trending-up' : 'trending-down'} 
            size={14} 
            color={trendUp ? Colors.success : Colors.error} 
          />
          <Text style={[styles.trendText, { color: trendUp ? Colors.success : Colors.error }]}>
            {trend}
          </Text>
        </View>
      )}
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.surface,
    padding: 16,
    borderRadius: 20,
    marginRight: 12,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: 'rgba(230, 81, 0, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  valueText: {
    color: 'white',
    fontSize: 22,
    fontFamily: 'Outfit_700Bold',
  },
  labelText: {
    color: Colors.textSecondary,
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
    marginTop: 2,
  },
  trendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    gap: 4,
  },
  trendText: {
    fontSize: 12,
    fontFamily: 'Inter_500Medium',
  },
});
