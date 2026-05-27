import React, { useEffect, useState } from 'react';
import { Modal, View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, ActivityIndicator } from 'react-native';
import * as adminService from '../../services/adminService';
import { Colors } from '../../constants/colors';
import { AuthButton } from '../auth/AuthButton';
import type { PlatformNotificationPayload } from '../../services/adminService';

type Props = {
  visible: boolean;
  onClose: () => void;
  onSend: (data: PlatformNotificationPayload) => void;
};

export const SendNotificationSheet: React.FC<Props> = ({ visible, onClose, onSend }) => {
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [type, setType] = useState<PlatformNotificationPayload['type']>('announcement');
  const [targetRole, setTargetRole] = useState<PlatformNotificationPayload['targetRole']>('all');
  const [targetCity, setTargetCity] = useState('');
  const [estimate, setEstimate] = useState<number | null>(null);
  const [estimateLoading, setEstimateLoading] = useState(false);

  useEffect(() => {
    if (!visible) return;
    const timer = setTimeout(() => {
      setEstimateLoading(true);
      void adminService
        .getNotificationEstimate(targetRole, targetCity || undefined)
        .then((r) => setEstimate(r.estimatedRecipients))
        .catch(() => setEstimate(null))
        .finally(() => setEstimateLoading(false));
    }, 400);
    return () => clearTimeout(timer);
  }, [visible, targetRole, targetCity]);

  const submit = () => {
    if (!title.trim() || !message.trim()) return;
    onSend({ title: title.trim(), message: message.trim(), type, targetRole, targetCity: targetCity.trim() || undefined });
    setTitle('');
    setMessage('');
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide">
      <View style={styles.container}>
        <ScrollView contentContainerStyle={styles.scroll}>
          <Text style={styles.heading}>Send Platform Notification</Text>
          <TextInput style={styles.input} placeholder="Title" placeholderTextColor={Colors.textMuted} value={title} onChangeText={setTitle} />
          <TextInput style={[styles.input, styles.area]} placeholder="Message" placeholderTextColor={Colors.textMuted} value={message} onChangeText={setMessage} multiline />
          <View style={styles.pills}>
            {(['announcement', 'promo', 'maintenance', 'feature'] as const).map((t) => (
              <TouchableOpacity key={t} style={[styles.pill, type === t && styles.pillActive]} onPress={() => setType(t)}>
                <Text style={styles.pillText}>{t}</Text>
              </TouchableOpacity>
            ))}
          </View>
          <View style={styles.pills}>
            {(['all', 'customer', 'organizer'] as const).map((r) => (
              <TouchableOpacity key={r} style={[styles.pill, targetRole === r && styles.pillActive]} onPress={() => setTargetRole(r)}>
                <Text style={styles.pillText}>{r}</Text>
              </TouchableOpacity>
            ))}
          </View>
          <TextInput
            style={styles.input}
            placeholder="Target city (optional)"
            placeholderTextColor={Colors.textMuted}
            value={targetCity}
            onChangeText={setTargetCity}
          />
          {estimateLoading ? (
            <ActivityIndicator color={Colors.accent} />
          ) : estimate != null ? (
            <Text style={styles.estimate}>Will be sent to ~{estimate} users</Text>
          ) : null}
          <AuthButton label="Send Notification" variant="primary" onPress={submit} />
          <TouchableOpacity onPress={onClose}><Text style={styles.cancel}>Cancel</Text></TouchableOpacity>
        </ScrollView>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg, paddingTop: 48 },
  scroll: { padding: 24, gap: 12 },
  heading: { color: 'white', fontFamily: 'Outfit_700Bold', fontSize: 22, marginBottom: 8 },
  input: { backgroundColor: Colors.surface, borderRadius: 12, padding: 14, color: 'white', borderWidth: 1, borderColor: Colors.border },
  area: { minHeight: 90, textAlignVertical: 'top' },
  pills: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  pill: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 100, backgroundColor: Colors.surface, borderWidth: 1, borderColor: Colors.border },
  pillActive: { borderColor: Colors.accent, backgroundColor: 'rgba(230,81,0,0.15)' },
  pillText: { color: Colors.textSecondary, fontSize: 12, textTransform: 'capitalize' },
  cancel: { color: Colors.textSecondary, textAlign: 'center', marginTop: 8 },
  estimate: { color: Colors.accent, fontSize: 13, fontFamily: 'Inter_500Medium' },
});
