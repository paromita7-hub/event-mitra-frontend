import React, { useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity, Alert } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import Animated, { FadeInDown, ZoomIn } from 'react-native-reanimated';
import { Colors } from '../../../constants/colors';
import { AuthInput } from '../../../components/auth/AuthInput';
import { AuthButton } from '../../../components/auth/AuthButton';
import { PasswordStrength } from '../../../components/auth/PasswordStrength';
import { resetPassword } from '../../../services/authApi';

export default function ResetPassword() {
  const router = useRouter();
  const { email } = useLocalSearchParams<{ email: string }>();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const rules = [
    { label: 'At least 8 characters', valid: password.length >= 8 },
    { label: 'At least one uppercase letter', valid: /[A-Z]/.test(password) },
    { label: 'At least one number', valid: /[0-9]/.test(password) },
    { label: 'At least one special character (!@#$%^&*)', valid: /[!@#$%^&*]/.test(password) },
  ];

  const allRulesMet = rules.every(rule => rule.valid);
  const passwordsMatch = password === confirmPassword && password.length > 0;

  const handleReset = async () => {
    if (!allRulesMet || !passwordsMatch) return;

    try {
      setIsLoading(true);
      await resetPassword(email, password);
      setIsLoading(false);
      setIsSuccess(true);
    } catch (error) {
      setIsLoading(false);
      Alert.alert('Reset failed', error instanceof Error ? error.message : 'Please try again.');
    }
  };

  if (isSuccess) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.content}>
          <View style={styles.successWrapper}>
            <Animated.View entering={ZoomIn.duration(600)} style={styles.successCircle}>
              <Feather name="check" size={48} color={Colors.success} />
            </Animated.View>
            <Animated.View entering={FadeInDown.delay(300)}>
              <Text style={styles.successTitle}>Password Reset!</Text>
              <Text style={styles.successSubtitle}>Your password has been successfully reset.</Text>
            </Animated.View>
            <Animated.View entering={FadeInDown.delay(500)} style={{ width: '100%', marginTop: 40 }}>
              <AuthButton 
                label="Back to Sign In" 
                onPress={() => router.replace('/auth/customer/sign-in' as any)} 
              />
            </Animated.View>
          </View>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Feather name="chevron-left" size={24} color="white" />
        </TouchableOpacity>

        <View style={styles.iconWrapper}>
          <View style={styles.iconCircle}>
            <Feather name="lock" size={36} color={Colors.accent} />
          </View>
        </View>

        <Animated.View entering={FadeInDown.delay(100)} style={styles.header}>
          <Text style={styles.title}>Set New Password</Text>
          <Text style={styles.subtitle}>
            Your new password must be different from your previous password.
          </Text>
        </Animated.View>

        <View style={styles.form}>
          <AuthInput
            label="New Password"
            placeholder="••••••••"
            leftIcon="lock"
            secureTextEntry={!showPassword}
            value={password}
            onChangeText={setPassword}
            rightIcon={showPassword ? 'eye-off' : 'eye'}
            onRightIconPress={() => setShowPassword(!showPassword)}
          />

          <PasswordStrength password={password} />

          <AuthInput
            label="Confirm New Password"
            placeholder="••••••••"
            leftIcon="lock"
            secureTextEntry={!showPassword}
            value={confirmPassword}
            onChangeText={setConfirmPassword}
          />

          <View style={styles.rulesContainer}>
            {rules.map((rule, index) => (
              <View key={index} style={styles.ruleRow}>
                <View style={[styles.ruleIndicator, rule.valid && styles.ruleIndicatorValid]}>
                  {rule.valid && <Feather name="check" size={10} color="white" />}
                </View>
                <Text style={[styles.ruleLabel, rule.valid && styles.ruleLabelValid]}>
                  {rule.label}
                </Text>
              </View>
            ))}
          </View>

          <AuthButton
            label="Reset Password"
            onPress={handleReset}
            loading={isLoading}
            disabled={!allRulesMet || !passwordsMatch}
            style={styles.resetBtn}
          />
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },
  content: { flex: 1, paddingHorizontal: 24 },
  backButton: { marginTop: 10, width: 40, height: 40, justifyContent: 'center' },
  iconWrapper: { alignItems: 'center', marginTop: 32, marginBottom: 24 },
  iconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: Colors.surfaceHigh,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: { alignItems: 'center', marginBottom: 32 },
  title: { fontFamily: 'Outfit_700Bold', fontSize: 26, color: 'white', textAlign: 'center' },
  subtitle: { fontFamily: 'Inter_400Regular', fontSize: 15, color: Colors.textSecondary, textAlign: 'center', marginTop: 12 },
  form: { width: '100%' },
  rulesContainer: { marginVertical: 20 },
  ruleRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  ruleIndicator: {
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: Colors.border,
    marginRight: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  ruleIndicatorValid: {
    backgroundColor: Colors.accent,
    borderColor: Colors.accent,
  },
  ruleLabel: { fontFamily: 'Inter_400Regular', fontSize: 13, color: Colors.textMuted },
  ruleLabelValid: { color: Colors.textSecondary },
  resetBtn: { marginTop: 8 },
  successWrapper: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  successCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'rgba(52, 199, 89, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 32,
    borderWidth: 2,
    borderColor: Colors.success,
  },
  successTitle: { fontFamily: 'Outfit_700Bold', fontSize: 28, color: 'white', textAlign: 'center', marginBottom: 12 },
  successSubtitle: { fontFamily: 'Inter_400Regular', fontSize: 16, color: Colors.textSecondary, textAlign: 'center' },
});
