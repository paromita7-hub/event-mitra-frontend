import React from 'react';
import { TouchableOpacity, Text, StyleSheet, View } from 'react-native';
import { FontAwesome } from '@expo/vector-icons';
import { Colors } from '../../constants/colors';

interface SocialButtonProps {
  provider: 'google' | 'apple';
  onPress: () => void;
}

export const SocialButton: React.FC<SocialButtonProps> = ({ provider, onPress }) => {
  const isGoogle = provider === 'google';
  const providerLabel = isGoogle ? 'Google' : 'Apple';
  const iconName = isGoogle ? 'google' : 'apple';
  const iconSize = isGoogle ? 20 : 22;

  return (
    <TouchableOpacity style={styles.button} onPress={onPress} activeOpacity={0.8}>
      <View style={styles.iconContainer}>
        <FontAwesome name={iconName} size={iconSize} color="white" />
      </View>
      <Text style={styles.text}>{`Continue with ${providerLabel}`}</Text>
      <View style={styles.spacer} />
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surfaceHigh,
    borderWidth: 1,
    borderColor: '#30364d', // Subtle border for dark mode
    height: 52,
    borderRadius: 100,
    paddingHorizontal: 20,
    justifyContent: 'space-between',
    width: '100%',
  },
  iconContainer: {
    width: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  spacer: {
    width: 22,
  },
  text: {
    fontFamily: 'Inter_500Medium',
    fontSize: 15,
    color: 'white',
  },
});
