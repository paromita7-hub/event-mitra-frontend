import React, { useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import Animated, { FadeInDown, useAnimatedStyle, withRepeat, withSequence, withTiming, withSpring } from 'react-native-reanimated';
import { Colors } from '../../../constants/colors';
import { AuthInput } from '../../../components/auth/AuthInput';
import { AuthButton } from '../../../components/auth/AuthButton';
import { requestPasswordResetOtp } from '../../../services/authApi';

export default function ForgotPassword() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const handleSendOTP = async () => {
    if (!email) return;

    try {
      setIsLoading(true);
      await requestPasswordResetOtp(email);
      setIsLoading(false);
      setIsSuccess(true);
      setTimeout(() => {
        router.push({
          pathname: '/auth/customer/otp-verify' as any,
          params: { email, context: 'forgot-password' }
        });
      }, 800);
    } catch (error) {
      setIsLoading(false);
      Alert.alert('Unable to send OTP', error instanceof Error ? error.message : 'Please try again.');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Feather name="chevron-left" size={24} color="white" />
        </TouchableOpacity>

        <View style={styles.iconWrapper}>
          <Animated.View entering={FadeInDown.delay(100).springify()} style={styles.iconCircle}>
            <Feather name={isSuccess ? "check" : "mail"} size={36} color={isSuccess ? Colors.success : Colors.accent} />
          </Animated.View>
        </View>

        <Animated.View entering={FadeInDown.delay(200)} style={styles.header}>
          <Text style={styles.title}>Forgot Password?</Text>
          <Text style={styles.subtitle}>
            No worries! Enter your registered email and we'll send you a 6-digit OTP to reset your password.
          </Text>
        </Animated.View>

        <View style={styles.form}>
          <AuthInput
            label="Registered Email"
            placeholder="you@example.com"
            leftIcon="mail"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoFocus
          />

          <AuthButton
            label={isSuccess ? "Sent!" : "Send OTP"}
            onPress={handleSendOTP}
            loading={isLoading}
            style={isSuccess ? { backgroundColor: Colors.success } : undefined}
          />
        </View>

        <TouchableOpacity 
          style={styles.backLink}
          onPress={() => router.back()}
        >
          <Text style={styles.backLinkText}>← Back to Sign In</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },
  content: { flex: 1, paddingHorizontal: 24 },
  backButton: { marginTop: 10, width: 40, height: 40, justifyContent: 'center' },
  iconWrapper: { alignItems: 'center', marginTop: 40, marginBottom: 32 },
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
  subtitle: { 
    fontFamily: 'Inter_400Regular', 
    fontSize: 15, 
    color: Colors.textSecondary, 
    textAlign: 'center', 
    marginTop: 12,
    lineHeight: 22 
  },
  form: { width: '100%' },
  backLink: { marginTop: 32, alignItems: 'center' },
  backLinkText: { fontFamily: 'Inter_500Medium', fontSize: 16, color: Colors.accent },
});
