import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Colors } from '../../constants/colors';

type Props = { title: string; showBack?: boolean; right?: React.ReactNode; borderTitle?: boolean };

export const AdminScreenHeader: React.FC<Props> = ({ title, showBack, right, borderTitle }) => {
  const router = useRouter();
  return (
    <View style={styles.row}>
      {showBack ? (
        <TouchableOpacity onPress={() => router.back()} style={styles.back}>
          <Feather name="chevron-left" size={24} color="white" />
        </TouchableOpacity>
      ) : (
        <View style={styles.back} />
      )}
      <Text style={[styles.title, borderTitle && styles.borderTitle]}>{title}</Text>
      <View style={styles.right}>{right}</View>
    </View>
  );
};

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12, gap: 8 },
  back: { width: 32 },
  title: { flex: 1, color: 'white', fontFamily: 'Outfit_700Bold', fontSize: 20, textAlign: 'center' },
  borderTitle: { borderLeftWidth: 3, borderLeftColor: Colors.adminAccent, paddingLeft: 12, textAlign: 'left' },
  right: { width: 32, alignItems: 'flex-end' },
});
