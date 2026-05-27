import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors } from '../../constants/colors';
import { formatRelative } from '../../utils/adminFormat';

type Props = { notification: Record<string, unknown> };

export const PlatformNotificationCard: React.FC<Props> = ({ notification }) => (
  <View style={styles.card}>
    <Text style={styles.type}>{String(notification.type)}</Text>
    <Text style={styles.title}>{String(notification.title)}</Text>
    <Text style={styles.msg} numberOfLines={2}>{String(notification.message)}</Text>
    <Text style={styles.meta}>Target: {String(notification.targetRole)} · {formatRelative(String(notification.sentAt))} · {String(notification.recipientCount)} recipients</Text>
    {notification.promoCode ? <Text style={styles.promo}>{String(notification.promoCode)} · {String(notification.promoDiscount)}% off</Text> : null}
  </View>
);

const styles = StyleSheet.create({
  card: { backgroundColor: Colors.surface, borderRadius: 16, padding: 14, marginBottom: 10, borderWidth: 1, borderColor: Colors.border },
  type: { color: Colors.adminBadge, fontSize: 11, fontFamily: 'Inter_600SemiBold', textTransform: 'uppercase' },
  title: { color: 'white', fontFamily: 'Outfit_600SemiBold', fontSize: 15, marginTop: 4 },
  msg: { color: Colors.textSecondary, fontSize: 13, marginTop: 4 },
  meta: { color: Colors.textMuted, fontSize: 11, marginTop: 8 },
  promo: { color: Colors.accent, fontSize: 12, marginTop: 4 },
});
