import React, { useState } from 'react';
import { Modal, View, Text, TextInput, StyleSheet, KeyboardAvoidingView, Platform, TouchableOpacity } from 'react-native';
import { Colors, BorderRadius } from '../../constants/colors';
import { AuthButton } from '../auth/AuthButton';

type Props = { visible: boolean; userName: string; onClose: () => void; onConfirm: (reason: string) => void };

export const SuspendConfirmSheet: React.FC<Props> = ({ visible, userName, onClose, onConfirm }) => {
  const [reason, setReason] = useState('');
  return (
    <Modal visible={visible} transparent animationType="slide">
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.overlay}>
        <View style={styles.sheet}>
          <Text style={styles.title}>Suspend {userName}?</Text>
          <Text style={styles.sub}>This will invalidate their active sessions.</Text>
          <TextInput style={styles.input} placeholder="Reason (required)" placeholderTextColor={Colors.textMuted} value={reason} onChangeText={setReason} multiline />
          <AuthButton label="Suspend Account" variant="primary" onPress={() => reason.trim() && onConfirm(reason.trim())} />
          <TouchableOpacity onPress={onClose}><Text style={styles.cancel}>Cancel</Text></TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.6)' },
  sheet: { backgroundColor: Colors.surfaceHigh, borderTopLeftRadius: 24, padding: 24, gap: 12 },
  title: { color: Colors.warning, fontFamily: 'Outfit_700Bold', fontSize: 18 },
  sub: { color: Colors.textSecondary, fontFamily: 'Inter_400Regular', fontSize: 14 },
  input: { backgroundColor: Colors.surface, borderRadius: 12, padding: 14, color: 'white', minHeight: 80, borderWidth: 1, borderColor: Colors.border },
  cancel: { color: Colors.textSecondary, textAlign: 'center', fontFamily: 'Inter_500Medium' },
});
