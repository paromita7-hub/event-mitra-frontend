import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Colors } from '../../constants/colors';
import { StatusBadge, userStatusLabel } from './StatusHelpers';
import { formatINR, getInitials } from '../../utils/adminFormat';

type Props = { user: Record<string, unknown>; profile?: Record<string, unknown> | null; onPress: () => void };

export const AdminOrganizerCard: React.FC<Props> = ({ user, profile, onPress }) => {
  const p = profile || {};
  const u = user as { firstName?: string; lastName?: string; email?: string; isActive?: boolean; isBanned?: boolean };
  return (
    <TouchableOpacity style={styles.card} onPress={onPress}>
      <View style={styles.avatar}><Text style={styles.initials}>{getInitials(u.firstName, u.lastName)}</Text></View>
      <View style={styles.body}>
        <Text style={styles.name}>{String(p.businessName || 'Organizer')}</Text>
        <Text style={styles.email}>{u.email}</Text>
        <View style={styles.badges}>
          {p.isKYCApproved ? <Text style={styles.verified}>Verified ✓</Text> : p.isKYCSubmitted ? <Text style={styles.pending}>KYC Pending</Text> : <Text style={styles.unverified}>Unverified</Text>}
          <StatusBadge status={userStatusLabel(u)} size="sm" />
        </View>
        <Text style={styles.stats}>{String(p.totalBookings || 0)} bookings · {formatINR(Number(p.totalRevenue || 0), true)}</Text>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: { flexDirection: 'row', backgroundColor: Colors.surface, borderRadius: 16, padding: 14, marginBottom: 10, borderWidth: 1, borderColor: Colors.border, gap: 12 },
  avatar: { width: 40, height: 40, borderRadius: 20, backgroundColor: Colors.adminAccent, alignItems: 'center', justifyContent: 'center' },
  initials: { color: 'white', fontFamily: 'Inter_700Bold' },
  body: { flex: 1 },
  name: { color: 'white', fontFamily: 'Outfit_600SemiBold', fontSize: 15 },
  email: { color: Colors.textSecondary, fontSize: 12 },
  badges: { flexDirection: 'row', gap: 8, marginTop: 6, alignItems: 'center' },
  verified: { color: Colors.adminBadge, fontSize: 11, fontFamily: 'Inter_600SemiBold' },
  pending: { color: Colors.accent, fontSize: 11 },
  unverified: { color: Colors.warning, fontSize: 11 },
  stats: { color: Colors.textMuted, fontSize: 11, marginTop: 4 },
});
