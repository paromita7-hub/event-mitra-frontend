import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet, TouchableOpacity, ViewStyle, TextInputProps } from 'react-native';
import { Feather } from '@expo/vector-icons';
import Animated, { useAnimatedStyle, withTiming, interpolateColor } from 'react-native-reanimated';
import { Colors } from '../../constants/colors';

interface AuthInputProps extends TextInputProps {
  label: string;
  leftIcon?: keyof typeof Feather.glyphMap;
  rightIcon?: keyof typeof Feather.glyphMap;
  onRightIconPress?: () => void;
  error?: string;
}

export const AuthInput: React.FC<AuthInputProps> = ({
  label,
  leftIcon,
  rightIcon,
  onRightIconPress,
  error,
  ...props
}) => {
  const [isFocused, setIsFocused] = useState(false);

  const animatedContainerStyle = useAnimatedStyle(() => {
    const borderColor = withTiming(
      error ? Colors.error : (isFocused ? Colors.accent : Colors.border),
      { duration: 200 }
    );

    return {
      borderColor,
      borderWidth: 1.5,
    };
  });

  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      <Animated.View style={[styles.inputWrapper, animatedContainerStyle]}>
        {leftIcon && (
          <Feather name={leftIcon} size={18} color={isFocused ? Colors.accent : Colors.textSecondary} style={styles.leftIcon} />
        )}
        <TextInput
          style={styles.input}
          placeholderTextColor={Colors.textMuted}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          selectionColor={Colors.accent}
          {...props}
        />
        {rightIcon && (
          <TouchableOpacity onPress={onRightIconPress} activeOpacity={0.7}>
            <Feather name={rightIcon} size={18} color={Colors.textSecondary} style={styles.rightIcon} />
          </TouchableOpacity>
        )}
      </Animated.View>
      {error && (
        <Text style={styles.errorText}>{error}</Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 20,
    width: '100%',
  },
  label: {
    fontFamily: 'Inter_500Medium',
    fontSize: 13,
    color: Colors.textSecondary,
    marginBottom: 8,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    height: 52,
    borderRadius: 14,
    paddingHorizontal: 16,
  },
  leftIcon: {
    marginRight: 12,
  },
  input: {
    flex: 1,
    height: '100%',
    color: Colors.textPrimary,
    fontFamily: 'Inter_400Regular',
    fontSize: 15,
  },
  rightIcon: {
    marginLeft: 12,
  },
  errorText: {
    fontFamily: 'Inter_400Regular',
    fontSize: 12,
    color: Colors.error,
    marginTop: 6,
  },
});
