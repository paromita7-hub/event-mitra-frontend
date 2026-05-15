import React, { useRef, useState } from 'react';
import { View, TextInput, StyleSheet, NativeSyntheticEvent, TextInputKeyPressEventData } from 'react-native';
import Animated, { useAnimatedStyle, withSpring, withSequence, useSharedValue } from 'react-native-reanimated';
import { Colors } from '../../constants/colors';

interface OTPInputProps {
  length?: number;
  value: string;
  onChange: (value: string) => void;
  error?: boolean;
}

export const OTPInput: React.FC<OTPInputProps> = ({
  length = 6,
  value,
  onChange,
  error = false,
}) => {
  const inputRefs = useRef<TextInput[]>([]);
  const [focusedIndex, setFocusedIndex] = useState<number | null>(null);

  const handleTextChange = (text: string, index: number) => {
    const newValue = value.split('');
    
    // Handle paste or multiple characters
    if (text.length > 1) {
      const pastedData = text.slice(0, length).split('');
      onChange(pastedData.join(''));
      inputRefs.current[Math.min(pastedData.length, length - 1)]?.focus();
      return;
    }

    newValue[index] = text;
    const finalValue = newValue.join('');
    onChange(finalValue);

    if (text !== '' && index < length - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyPress = (e: NativeSyntheticEvent<TextInputKeyPressEventData>, index: number) => {
    if (e.nativeEvent.key === 'Backspace' && value[index] === '' && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  return (
    <View style={styles.container}>
      {Array.from({ length }).map((_, index) => (
        <OTPBox
          key={index}
          ref={(ref: TextInput | null) => {
            if (ref) inputRefs.current[index] = ref;
          }}
          value={value[index] || ''}
          focused={focusedIndex === index}
          error={error}
          onFocus={() => setFocusedIndex(index)}
          onBlur={() => setFocusedIndex(null)}
          onChangeText={(text: string) => handleTextChange(text, index)}
          onKeyPress={(e: NativeSyntheticEvent<TextInputKeyPressEventData>) => handleKeyPress(e, index)}
        />
      ))}
    </View>
  );
};

const OTPBox = React.forwardRef<TextInput, any>(({ value, focused, error, ...props }, ref) => {
  const scale = useSharedValue(1);

  React.useEffect(() => {
    if (value) {
      scale.value = withSequence(
        withSpring(1.15),
        withSpring(1)
      );
    }
  }, [value]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    borderColor: withSpring(
      error ? Colors.error : (focused ? Colors.accent : Colors.border)
    ),
    borderWidth: 1.5,
    backgroundColor: Colors.surface,
  }));

  const shadowStyle = useAnimatedStyle(() => ({
    shadowOpacity: withSpring(focused ? 0.3 : 0),
    shadowColor: Colors.accent,
    shadowRadius: 10,
    elevation: focused ? 4 : 0,
  } as any));

  return (
    <Animated.View style={[styles.box, animatedStyle, shadowStyle]}>
      <TextInput
        ref={ref}
        style={styles.boxText}
        keyboardType="number-pad"
        maxLength={2} // Allow 2 for easier paste detection
        placeholder=""
        {...props}
      />
    </Animated.View>
  );
});

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginVertical: 20,
  },
  box: {
    width: 50,
    height: 60,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  boxText: {
    fontFamily: 'Outfit_700Bold',
    fontSize: 24,
    color: 'white',
    textAlign: 'center',
    width: '100%',
  },
});
