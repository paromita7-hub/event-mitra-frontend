import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Colors } from '../../constants/colors';
import { formatRelative, getInitials } from '../../utils/adminFormat';

type Props = { profile: Record<string, unknown>; compact?: boolean; onReview: () => void };

const userOf = (p: Record<string, unknown>) => (p.user && typeof p.user === 'object' ? p.user as Record<string, unknown> : {});

export const KYCReviewCard: React.FC<Props> = ({ profile, compact, onReview }) => {
  const user = userOf(profile);
  const docs = Array.isArray(profile.kycDocuments) ? profile.kycDocuments : [];
  return (
    <View style={[styles.card, compact && styles.compact]}>
      <View style={styles.avatar}><Text style={styles.initials}>{getInitials(String(user.firstName), String(user.lastName))}</Text></View>
      <View style={styles.body}>
        <Text style={styles.name}>{String(profile.businessName || 'Business')}</Text>
        <Text style={styles.muted}>{String(user.firstName)} {String(user.lastName)} · {String(profile.city || user.city || '')}</Text>
        <Text style={styles.sub}>KYC submitted {formatRelative(String(profile.updatedAt || profile.createdAt))}</Text>
        <View style={styles.pills}>{docs.slice(0, 3).map((d: Record<string, unknown>, i) => <Text key={i} style={styles.pill}>{String(d.type || 'Doc')}</Text>)}</View>
      </View>
      <TouchableOpacity onPress={onReview}><Text style={styles.btn}>Review KYC</Text></TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  card: { flexDirection: 'row', backgroundColor: Colors.surface, borderRadius: 16, padding: 14, marginBottom: 10, borderWidth: 1, borderColor: Colors.border, gap: 10, alignItems: 'center' },
  compact: { width: 300 },
  avatar: { width: 44, height: 44, borderRadius: 22, backgroundColor: Colors.adminAccent, alignItems: 'center', justifyContent: 'center' },
  initials: { color: 'white', fontFamily: 'Inter_700Bold' },
  body: { flex: 1 },
  name: { color: 'white', fontFamily: 'Outfit_600SemiBold', fontSize: 14 },
  muted: { color: Colors.textSecondary, fontSize: 11 },
  sub: { color: Colors.textMuted, fontSize: 10, marginTop: 4 },
  pills: { flexDirection: 'row', gap: 6, marginTop: 6 },
  pill: { backgroundColor: Colors.surfaceHigh, color: Colors.textSecondary, fontSize: 10, paddingHorizontal: 8, paddingVertical: 2, borderRadius: 100, overflow: 'hidden' },
  btn: { color: Colors.accent, fontFamily: 'Inter_600SemiBold', fontSize: 12 },
});
