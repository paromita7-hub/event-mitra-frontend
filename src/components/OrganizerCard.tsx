import React from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { Colors } from '../constants/colors';
import { CustomerOrganizer } from '../types/customer';
import { StarRating } from './StarRating';

interface OrganizerCardProps {
  organizer: CustomerOrganizer;
  onPress?: () => void;
}

export const OrganizerCard: React.FC<OrganizerCardProps> = ({ organizer, onPress }) => {
  return (
    <TouchableOpacity style={styles.container} activeOpacity={0.8} onPress={onPress}>
      <View style={styles.avatarWrapper}>
        <Image source={{ uri: organizer.avatar }} style={styles.avatar} />
        {organizer.verified && (
          <View style={styles.verifiedBadge}>
            <MaterialIcons name="verified" size={16} color={Colors.accentBlue} />
          </View>
        )}
      </View>
      
      <Text style={styles.name}>{organizer.name}</Text>
      
      <View style={styles.tag}>
        <Text style={styles.tagText}>{organizer.specialty}</Text>
      </View>
      
      <StarRating rating={organizer.rating} size={10} showText={false} />
      <Text style={styles.cityText}>{organizer.city}</Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    width: 120,
    marginRight: 16,
  },
  avatarWrapper: {
    marginBottom: 12,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 2,
    borderColor: Colors.border,
  },
  verifiedBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: Colors.bg,
    borderRadius: 10,
  },
  name: {
    color: 'white',
    fontSize: 14,
    fontFamily: 'Outfit_600SemiBold',
    textAlign: 'center',
    marginBottom: 4,
  },
  tag: {
    backgroundColor: Colors.surfaceHigh,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 100,
    marginBottom: 6,
  },
  tagText: {
    color: Colors.textSecondary,
    fontSize: 10,
    fontFamily: 'Inter_500Medium',
  },
  cityText: {
    color: Colors.textMuted,
    fontSize: 10,
    fontFamily: 'Inter_400Regular',
    marginTop: 2,
  },
});
