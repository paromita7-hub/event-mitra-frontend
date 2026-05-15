import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  withSequence,
  withTiming,
  useSharedValue,
} from 'react-native-reanimated';
import { Colors } from '../constants/colors';

type ToastProps = {
  visible: boolean;
  message: string;
  variant: 'success' | 'error' | 'info';
};

const variantStyles = {
  success: { backgroundColor: Colors.success },
  error: { backgroundColor: Colors.error },
  info: { backgroundColor: '#B8860B' },
};

export const Toast: React.FC<ToastProps> = ({ visible, message, variant }) => {
  const translateY = useSharedValue(120);
  const opacity = useSharedValue(0);

  React.useEffect(() => {
    if (!visible) {
      translateY.value = withTiming(120, { duration: 180 });
      opacity.value = withTiming(0, { duration: 180 });
      return;
    }

    translateY.value = withSequence(
      withTiming(0, { duration: 220 }),
      withTiming(0, { duration: 2500 }),
      withTiming(120, { duration: 220 }),
    );
    opacity.value = withSequence(
      withTiming(1, { duration: 220 }),
      withTiming(1, { duration: 2500 }),
      withTiming(0, { duration: 180 }),
    );
  }, [opacity, translateY, visible]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
    opacity: opacity.value,
  }));

  if (!message) return null;

  return (
    <Animated.View pointerEvents="none" style={[styles.wrapper, animatedStyle]}>
      <View style={[styles.toast, variantStyles[variant]]}>
        <Text style={styles.text}>{message}</Text>
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: 92,
    zIndex: 200,
  },
  toast: {
    borderRadius: 18,
    paddingHorizontal: 16,
    paddingVertical: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.24,
    shadowRadius: 12,
    elevation: 8,
  },
  text: {
    color: Colors.textPrimary,
    fontFamily: 'Inter_500Medium',
    fontSize: 14,
    textAlign: 'center',
  },
});
