import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity, Alert } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
import { Colors } from '../../../constants/colors';
import { OTPInput } from '../../../components/auth/OTPInput';
import { AuthButton } from '../../../components/auth/AuthButton';
import { resendOtp, verifyOtp } from '../../../services/authApi';
import { useAuth } from '../../../constants/authStore';

export default function OTPVerify() {
  const router = useRouter();
  const { email, context } = useLocalSearchParams<{ email: string; context: string }>();
  const { setAuthSession } = useAuth();
  
  const [otp, setOtp] = useState('');
  const [error, setError] = useState(false);
  const [timer, setTimer] = useState(60);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    let interval: any;
    if (timer > 0) {
      interval = setInterval(() => {
        setTimer((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [timer]);

  const handleVerify = async () => {
    if (otp.length < 6) return;

    try {
      setError(false);
      setIsLoading(true);
      const purpose = context === 'signup' ? 'email_verify' : 'forgot_password';
      const response = await verifyOtp({ email, otp, purpose });

      setIsLoading(false);
      if (context === 'signup') {
        if ('accessToken' in response.data) {
          setAuthSession(response.data);
        }
        router.replace('/(tabs)' as any);
      } else {
        router.push({
          pathname: '/auth/customer/reset-password' as any,
          params: { email }
        });
      }
    } catch (error) {
      setIsLoading(false);
      setError(true);
      Alert.alert('Verification failed', error instanceof Error ? error.message : 'Invalid OTP.');
    }
  };

  const handleResend = async () => {
    if (timer === 0) {
      try {
        await resendOtp({
          email,
          purpose: context === 'signup' ? 'email_verify' : 'forgot_password',
        });
        setTimer(60);
        setOtp('');
        setError(false);
      } catch (error) {
        Alert.alert('Unable to resend OTP', error instanceof Error ? error.message : 'Please try again.');
      }
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Feather name="chevron-left" size={24} color="white" />
        </TouchableOpacity>

        <Animated.View entering={FadeInUp.delay(100).duration(600)} style={styles.iconWrapper}>
          <View style={styles.iconCircle}>
            <Feather name="shield" size={36} color={Colors.accent} />
          </View>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(200)} style={styles.header}>
          <Text style={styles.title}>Verify your email</Text>
          <Text style={styles.subtitle}>We've sent a 6-digit code to</Text>
          <Text style={styles.emailText}>{email}</Text>
        </Animated.View>

        <OTPInput 
          value={otp} 
          onChange={setOtp} 
          error={error} 
        />

        {error && (
          <View style={styles.errorRow}>
            <Feather name="alert-circle" size={14} color={Colors.error} />
            <Text style={styles.errorText}>Invalid code. Please try again.</Text>
          </View>
        )}

        <View style={styles.resendRow}>
          <Text style={styles.resendText}>Didn't receive the code? </Text>
          {timer > 0 ? (
            <Text style={styles.timerText}>Resend in 0:{timer.toString().padStart(2, '0')}</Text>
          ) : (
            <TouchableOpacity onPress={handleResend}>
              <Text style={styles.resendLink}>Resend OTP</Text>
            </TouchableOpacity>
          )}
        </View>

        <AuthButton
          label="Verify Code"
          onPress={handleVerify}
          loading={isLoading}
          disabled={otp.length < 6}
          style={styles.verifyBtn}
        />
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
  header: { alignItems: 'center', marginBottom: 20 },
  title: { fontFamily: 'Outfit_700Bold', fontSize: 26, color: 'white', textAlign: 'center' },
  subtitle: { fontFamily: 'Inter_400Regular', fontSize: 15, color: Colors.textSecondary, textAlign: 'center', marginTop: 8 },
  emailText: { fontFamily: 'Outfit_600SemiBold', fontSize: 16, color: 'white', textAlign: 'center', marginTop: 4 },
  errorRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginTop: -10, marginBottom: 20 },
  errorText: { fontFamily: 'Inter_400Regular', fontSize: 14, color: Colors.error, marginLeft: 6 },
  resendRow: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginBottom: 32 },
  resendText: { fontFamily: 'Inter_400Regular', fontSize: 14, color: Colors.textSecondary },
  timerText: { fontFamily: 'Inter_500Medium', fontSize: 14, color: Colors.textMuted },
  resendLink: { fontFamily: 'Inter_600SemiBold', fontSize: 14, color: Colors.accent },
  verifyBtn: { marginTop: 8 },
});
