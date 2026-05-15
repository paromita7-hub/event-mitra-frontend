import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Feather } from '@expo/vector-icons';
import Animated, { useAnimatedStyle, withTiming, withSpring } from 'react-native-reanimated';
import { Colors } from '../../constants/colors';

interface StepIndicatorProps {
  currentStep: number;
  totalSteps: number;
}

const STEP_LABELS = ['Account', 'Business', 'Venue'];

export const StepIndicator: React.FC<StepIndicatorProps> = ({ currentStep, totalSteps }) => {
  return (
    <View style={styles.container}>
      <View style={styles.stepsRow}>
        {Array.from({ length: totalSteps }).map((_, index) => {
          const step = index + 1;
          const isCompleted = currentStep > step;
          const isActive = currentStep === step;

          return (
            <React.Fragment key={index}>
              <StepCircle 
                step={step} 
                isActive={isActive} 
                isCompleted={isCompleted} 
              />
              {index < totalSteps - 1 && (
                <StepLine isCompleted={currentStep > step} />
              )}
            </React.Fragment>
          );
        })}
      </View>
      <View style={styles.labelsRow}>
        {STEP_LABELS.map((label, index) => (
          <Text 
            key={index} 
            style={[
              styles.label, 
              currentStep === index + 1 ? styles.activeLabel : styles.inactiveLabel
            ]}
          >
            {label}
          </Text>
        ))}
      </View>
    </View>
  );
};

const StepCircle = ({ step, isActive, isCompleted }: { step: number; isActive: boolean; isCompleted: boolean }) => {
  const animatedStyle = useAnimatedStyle(() => ({
    backgroundColor: withTiming(
      isCompleted || isActive ? Colors.accent : 'transparent'
    ),
    borderColor: withTiming(
      isCompleted || isActive ? Colors.accent : Colors.border
    ),
    transform: [{ scale: withSpring(isActive ? 1.1 : 1) }],
  }));

  return (
    <Animated.View style={[styles.circle, animatedStyle]}>
      {isCompleted ? (
        <Feather name="check" size={12} color={Colors.bg} />
      ) : (
        <Text style={[styles.stepNumber, (isActive || isCompleted) && styles.activeStepNumber]}>
          {step}
        </Text>
      )}
    </Animated.View>
  );
};

const StepLine = ({ isCompleted }: { isCompleted: boolean }) => {
  const animatedStyle = useAnimatedStyle(() => ({
    backgroundColor: withTiming(
      isCompleted ? Colors.accent : Colors.border
    ),
    width: withSpring(isCompleted ? '100%' : '100%'), // Placeholder for progress width if needed
  }));

  return (
    <View style={styles.lineOuter}>
      <Animated.View style={[styles.lineInner, animatedStyle]} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    paddingVertical: 20,
    alignItems: 'center',
  },
  stepsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    width: '80%',
  },
  circle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1.5,
    justifyContent: 'center',
    alignItems: 'center',
  },
  stepNumber: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 12,
    color: Colors.textMuted,
  },
  activeStepNumber: {
    color: Colors.bg,
  },
  lineOuter: {
    flex: 1,
    height: 2,
    backgroundColor: Colors.border,
    marginHorizontal: 4,
  },
  lineInner: {
    height: '100%',
  },
  labelsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '85%',
    marginTop: 8,
  },
  label: {
    fontFamily: 'Inter_500Medium',
    fontSize: 11,
    width: 60,
    textAlign: 'center',
  },
  activeLabel: {
    color: Colors.accent,
  },
  inactiveLabel: {
    color: Colors.textMuted,
  },
});
