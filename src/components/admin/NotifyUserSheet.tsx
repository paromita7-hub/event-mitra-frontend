import React, { useState } from 'react';
import { Modal, View, Text, TextInput, TouchableOpacity, StyleSheet } from 'react-native';
import { Colors } from '../../constants/colors';
import { AuthButton } from '../auth/AuthButton';

type Props = {
  visible: boolean;
  onClose: () => void;
  onSend: (title: string, message: string) => void | Promise<void>;
};

export const NotifyUserSheet: React.FC<Props> = ({ visible, onClose, onSend }) => {
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.overlay}>
        <View style={styles.sheet}>
          <Text style={styles.heading}>Send notification</Text>
          <TextInput style={styles.input} placeholder="Title" placeholderTextColor={Colors.textMuted} value={title} onChangeText={setTitle} />
          <TextInput style={[styles.input, styles.area]} placeholder="Message" placeholderTextColor={Colors.textMuted} value={message} onChangeText={setMessage} multiline />
          <AuthButton
            label="Send"
            variant="primary"
            onPress={() => {
              if (!title.trim() || !message.trim()) return;
              void onSend(title.trim(), message.trim());
              setTitle('');
              setMessage('');
              onClose();
            }}
          />
          <TouchableOpacity onPress={onClose}><Text style={styles.cancel}>Cancel</Text></TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.5)' },
  sheet: { backgroundColor: Colors.surface, borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 24, gap: 12 },
  heading: { color: 'white', fontFamily: 'Outfit_700Bold', fontSize: 20 },
  input: { backgroundColor: Colors.bg, borderRadius: 12, padding: 14, color: 'white' },
  area: { minHeight: 90, textAlignVertical: 'top' },
  cancel: { color: Colors.textSecondary, textAlign: 'center' },
});
