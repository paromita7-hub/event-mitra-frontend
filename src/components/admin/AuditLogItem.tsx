import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { Colors } from '../../constants/colors';
import { formatRelative } from '../../utils/adminFormat';

type Props = { log: Record<string, unknown> };

const iconFor = (action: string): keyof typeof Feather.glyphMap => {
  if (action.includes('approved') || action.includes('activated')) return 'check-circle';
  if (action.includes('suspended') || action.includes('rejected') || action.includes('banned')) return 'alert-circle';
  return 'activity';
};

export const AuditLogItem: React.FC<Props> = ({ log }) => {
  const action = String(log.action || '');
  const admin = log.admin && typeof log.admin === 'object' ? log.admin as { firstName?: string; lastName?: string } : null;
  return (
    <View style={styles.row}>
      <Feather name={iconFor(action)} size={18} color={Colors.adminBadge} />
      <View style={styles.body}>
        <Text style={styles.desc}>{String(log.description || action)}</Text>
        <Text style={styles.meta}>
          by {admin ? `${admin.firstName} ${admin.lastName}` : 'Admin'} · {formatRelative(String(log.createdAt))}
          {log.ipAddress ? ` · from ${String(log.ipAddress)}` : ''}
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 12, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: Colors.border },
  body: { flex: 1 },
  desc: { color: 'white', fontFamily: 'Inter_500Medium', fontSize: 13 },
  meta: { color: Colors.textMuted, fontSize: 11, marginTop: 4 },
});
