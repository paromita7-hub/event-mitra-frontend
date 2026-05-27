import React, { useState } from 'react';
import { Modal, View, Text, TouchableOpacity, StyleSheet, Pressable } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { Colors } from '../../constants/colors';

export type AdminAction = {
  id: string;
  label: string;
  icon?: keyof typeof Feather.glyphMap;
  destructive?: boolean;
  onPress: () => void | Promise<void>;
};

type Props = {
  actions: AdminAction[];
};

export const AdminActionMenu: React.FC<Props> = ({ actions }) => {
  const [open, setOpen] = useState(false);

  return (
    <>
      <TouchableOpacity onPress={() => setOpen(true)} hitSlop={12}>
        <Feather name="more-vertical" size={20} color={Colors.textSecondary} />
      </TouchableOpacity>
      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <Pressable style={styles.backdrop} onPress={() => setOpen(false)}>
          <View style={styles.sheet}>
            {actions.map((action) => (
              <TouchableOpacity
                key={action.id}
                style={styles.row}
                onPress={() => {
                  setOpen(false);
                  void action.onPress();
                }}
              >
                {action.icon ? (
                  <Feather name={action.icon} size={18} color={action.destructive ? Colors.error : Colors.textSecondary} />
                ) : null}
                <Text style={[styles.label, action.destructive && styles.destructive]}>{action.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </Pressable>
      </Modal>
    </>
  );
};

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  sheet: { backgroundColor: Colors.surface, borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 16, paddingBottom: 32 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 14 },
  label: { color: 'white', fontFamily: 'Inter_500Medium', fontSize: 15 },
  destructive: { color: Colors.error },
});
