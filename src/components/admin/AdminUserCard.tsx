import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { Colors } from '../../constants/colors';
import { StatusBadge, userStatusLabel } from './StatusHelpers';
import { formatINR, getInitials } from '../../utils/adminFormat';

type User = {
  firstName?: string;
  lastName?: string;
  email?: string;
  city?: string;
  createdAt?: string;
  isActive?: boolean;
  isBanned?: boolean;
  bookingCount?: number;
  totalSpent?: number;
};

type Props = { user: User; onPress: () => void };

export const AdminUserCard: React.FC<Props> = ({ user, onPress }) => (
  <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.85}>
    <View style={styles.avatar}><Text style={styles.initials}>{getInitials(user.firstName, user.lastName)}</Text></View>
    <View style={styles.body}>
      <Text style={styles.name}>{user.firstName} {user.lastName}</Text>
      <Text style={styles.email}>{user.email}</Text>
      <View style={styles.row}><Feather name="map-pin" size={12} color={Colors.textMuted} /><Text style={styles.muted}>{user.city || '—'}</Text></View>
    </View>
    <View style={styles.right}>
      <StatusBadge status={userStatusLabel(user)} size="sm" />
      {user.bookingCount !== undefined && <Text style={styles.stat}>{user.bookingCount} bookings</Text>}
      {user.totalSpent !== undefined && <Text style={styles.gold}>{formatINR(user.totalSpent)}</Text>}
    </View>
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  card: { flexDirection: 'row', backgroundColor: Colors.surface, borderRadius: 16, padding: 14, marginBottom: 10, borderWidth: 1, borderColor: Colors.border, gap: 12 },
  avatar: { width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(230,81,0,0.2)', alignItems: 'center', justifyContent: 'center' },
  initials: { color: Colors.accent, fontFamily: 'Inter_700Bold', fontSize: 14 },
  body: { flex: 1 },
  name: { color: 'white', fontFamily: 'Outfit_600SemiBold', fontSize: 15 },
  email: { color: Colors.textSecondary, fontSize: 12, fontFamily: 'Inter_400Regular', marginTop: 2 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 },
  muted: { color: Colors.textMuted, fontSize: 11, fontFamily: 'Inter_400Regular' },
  right: { alignItems: 'flex-end', gap: 6 },
  stat: { color: Colors.textSecondary, fontSize: 11, fontFamily: 'Inter_400Regular' },
  gold: { color: Colors.accent, fontFamily: 'Inter_600SemiBold', fontSize: 12 },
});
