import React from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { Colors } from '../../constants/colors';

interface TicketTypeRowProps {
  onDelete: () => void;
  index: number;
}

export const TicketTypeRow: React.FC<TicketTypeRowProps> = ({ onDelete, index }) => {
  return (
    <View style={styles.container}>
      <View style={styles.topRow}>
        <Text style={styles.label}>Ticket Type {index + 1}</Text>
        <TouchableOpacity onPress={onDelete}>
          <Feather name="trash-2" size={18} color={Colors.error} />
        </TouchableOpacity>
      </View>
      
      <View style={styles.inputGrid}>
        <TextInput 
          style={[styles.input, { flex: 2 }]} 
          placeholder="Name (e.g. VIP)" 
          placeholderTextColor={Colors.textMuted}
        />
        <TextInput 
          style={[styles.input, { flex: 1.5 }]} 
          placeholder="Price ₹" 
          placeholderTextColor={Colors.textMuted}
          keyboardType="numeric"
        />
        <TextInput 
          style={[styles.input, { flex: 1 }]} 
          placeholder="Qty" 
          placeholderTextColor={Colors.textMuted}
          keyboardType="numeric"
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: 'rgba(255,255,255,0.02)',
    padding: 12,
    borderRadius: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  label: {
    color: Colors.accent,
    fontSize: 12,
    fontFamily: 'Inter_600SemiBold',
    textTransform: 'uppercase',
  },
  inputGrid: {
    flexDirection: 'row',
    gap: 8,
  },
  input: {
    backgroundColor: Colors.surface,
    height: 48,
    borderRadius: 10,
    paddingHorizontal: 12,
    color: 'white',
    fontSize: 14,
    borderWidth: 1,
    borderColor: Colors.border,
  },
});
