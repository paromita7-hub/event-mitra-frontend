import React from 'react';
import { TouchableOpacity, StyleSheet } from 'react-native';
import { DashboardStatCard } from '../organizer/DashboardStatCard';
import type { Feather } from '@expo/vector-icons';

type Props = {
  icon: keyof typeof Feather.glyphMap;
  value: string;
  label: string;
  trend?: string;
  trendUp?: boolean;
  onPress?: () => void;
};

export const AdminStatCard: React.FC<Props> = ({ onPress, ...rest }) => {
  const card = <DashboardStatCard {...rest} />;
  if (!onPress) return card;
  return (
    <TouchableOpacity activeOpacity={0.85} onPress={onPress} style={styles.touch}>
      {card}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  touch: { marginRight: 0 },
});
