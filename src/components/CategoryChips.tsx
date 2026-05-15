import React, { useState } from 'react';
import { ScrollView, Text, StyleSheet, TouchableOpacity } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withSpring } from 'react-native-reanimated';
import { Colors } from '../constants/colors';
import { CATEGORIES } from '../constants/categories';

interface CategoryChipProps {
  label: string;
  icon: string;
  isActive: boolean;
  onPress: () => void;
}

const CategoryChip: React.FC<CategoryChipProps> = ({ label, icon, isActive, onPress }) => {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePress = () => {
    scale.value = withSpring(1.1, {}, () => {
      scale.value = withSpring(1);
    });
    onPress();
  };

  return (
    <Animated.View style={animatedStyle}>
      <TouchableOpacity
        style={[styles.chip, isActive && styles.activeChip]}
        onPress={handlePress}
        activeOpacity={0.8}
      >
        <Text style={styles.chipIcon}>{icon}</Text>
        <Text style={[styles.chipText, isActive && styles.activeChipText]}>
          {label}
        </Text>
      </TouchableOpacity>
    </Animated.View>
  );
};

interface CategoryChipsProps {
  activeId?: string;
  onSelect?: (category: string) => void;
}

export const CategoryChips: React.FC<CategoryChipsProps> = ({ activeId: controlledId, onSelect }) => {
  const [internalActiveId, setInternalActiveId] = useState(CATEGORIES[0]?.id || '');
  const activeId = controlledId ?? internalActiveId;

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.container}
    >
      {CATEGORIES.map((cat) => (
        <CategoryChip
          key={cat.id}
          label={cat.name}
          icon={cat.icon}
          isActive={activeId === cat.id}
          onPress={() => {
            setInternalActiveId(cat.id);
            onSelect?.(cat.name);
          }}
        />
      ))}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 100,
    marginRight: 10,
    borderWidth: 1,
    borderColor: Colors.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  activeChip: {
    backgroundColor: Colors.accent,
    borderColor: Colors.accent,
  },
  chipIcon: {
    fontSize: 16,
    marginRight: 6,
  },
  chipText: {
    color: Colors.textSecondary,
    fontSize: 14,
    fontFamily: 'Inter_600SemiBold',
  },
  activeChipText: {
    color: Colors.bg,
  },
});
