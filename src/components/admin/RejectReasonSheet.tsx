import React, { useState } from 'react';
import { Modal, View, Text, TextInput, TouchableOpacity, StyleSheet, KeyboardAvoidingView, Platform } from 'react-native';
import { Colors, BorderRadius } from '../../constants/colors';
import { AuthButton } from '../auth/AuthButton';

type Props = {
  visible: boolean;
  title: string;
  onClose: () => void;
  onConfirm: (reason: string) => void;
};

export const RejectReasonSheet: React.FC<Props> = ({ visible, title, onClose, onConfirm }) => {
  const [reason, setReason] = useState('');
  return (
    <Modal visible={visible} transparent animationType="slide">
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.overlay}>
        <View style={styles.sheet}>
          <Text style={styles.title}>{title}</Text>
          <TextInput
            style={styles.input}
            placeholder="Reason for rejection"
            placeholderTextColor={Colors.textMuted}
            value={reason}
            onChangeText={setReason}
            multiline
            numberOfLines={4}
          />
          <AuthButton label="Reject" variant="primary" onPress={() => reason.trim() && onConfirm(reason.trim())} />
          <TouchableOpacity onPress={onClose} style={styles.cancel}>
            <Text style={styles.cancelText}>Cancel</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.6)' },
  sheet: { backgroundColor: Colors.surfaceHigh, borderTopLeftRadius: BorderRadius.sheet, borderTopRightRadius: BorderRadius.sheet, padding: 24, gap: 12 },
  title: { color: 'white', fontFamily: 'Outfit_700Bold', fontSize: 18 },
  input: { backgroundColor: Colors.surface, borderRadius: BorderRadius.input, padding: 14, color: 'white', minHeight: 100, textAlignVertical: 'top', borderWidth: 1, borderColor: Colors.border },
  cancel: { alignItems: 'center', padding: 8 },
  cancelText: { color: Colors.textSecondary, fontFamily: 'Inter_500Medium' },
});
