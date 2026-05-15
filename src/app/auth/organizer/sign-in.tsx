import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, KeyboardAvoidingView, Platform, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, { FadeInDown, FadeIn } from 'react-native-reanimated';
import { Colors } from '../../../constants/colors';
import { Logo } from '../../../components/Logo';
import { AuthInput } from '../../../components/auth/AuthInput';
import { AuthButton } from '../../../components/auth/AuthButton';
import { SocialButton } from '../../../components/auth/SocialButton';
import { useAuth } from '../../../constants/authStore';

export default function OrganizerSignIn() {
  const router = useRouter();
  const { login } = useAuth();
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSignIn = async () => {
    if (!email || !password) {
      setError('Please fill in all fields');
      return;
    }

    setError(null);
    setIsLoading(true);
    
    const result = await login(email, password, 'organizer');
    
    if (result.success) {
      router.replace('/organizer/(tabs)/dashboard' as any);
    } else {
      setError(result.error || 'Login failed');
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView 
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <TouchableOpacity 
            style={styles.backButton} 
            onPress={() => router.back()}
          >
            <Feather name="chevron-left" size={24} color="white" />
          </TouchableOpacity>

          <View style={styles.logoWrapper}>
            <Logo size="sm" />
          </View>

          <Animated.View entering={FadeInDown.delay(200).duration(600)} style={styles.header}>
            <Text style={styles.title}>Welcome back, Partner 🤝</Text>
            <Text style={styles.subtitle}>Sign in to manage your events and bookings</Text>
          </Animated.View>

          <View style={styles.form}>
            <Animated.View entering={FadeInDown.delay(300).duration(600)}>
              <AuthInput
                label="Registered Business Email"
                placeholder="business@example.com"
                leftIcon="mail"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
              />
            </Animated.View>

            <Animated.View entering={FadeInDown.delay(400).duration(600)}>
              <AuthInput
                label="Password"
                placeholder="Enter your password"
                leftIcon="lock"
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
                rightIcon={showPassword ? 'eye-off' : 'eye'}
                onRightIconPress={() => setShowPassword(!showPassword)}
              />
            </Animated.View>

            <TouchableOpacity 
              onPress={() => router.push('/auth/organizer/forgot-password' as any)}
              style={styles.forgotPassword}
            >
              <Text style={styles.forgotPasswordText}>Forgot Password?</Text>
            </TouchableOpacity>

            <Animated.View entering={FadeInDown.delay(500).duration(600)}>
              <AuthButton 
                label="Sign In" 
                onPress={handleSignIn} 
                loading={isLoading}
                style={styles.signInButton}
              />
            </Animated.View>

            {error && (
              <Animated.View entering={FadeIn.duration(400)} style={styles.errorBanner}>
                <Feather name="alert-circle" size={18} color={Colors.error} />
                <Text style={styles.errorText}>{error}</Text>
              </Animated.View>
            )}
          </View>

          <View style={styles.divider}>
            <View style={styles.line} />
            <Text style={styles.dividerText}>or continue with</Text>
            <View style={styles.line} />
          </View>

          <View style={styles.socialButtons}>
            <SocialButton 
              provider="google" 
              onPress={() => {
                setIsLoading(true);
                setTimeout(() => router.replace('/organizer/(tabs)/dashboard' as any), 800);
              }} 
            />
            <SocialButton 
              provider="apple" 
              onPress={() => {
                setIsLoading(true);
                setTimeout(() => router.replace('/organizer/(tabs)/dashboard' as any), 800);
              }} 
            />
          </View>

          <View style={styles.infoNote}>
            <Feather name="info" size={16} color={Colors.textMuted} />
            <Text style={styles.infoNoteText}>
              New organizers require identity verification after sign up.
            </Text>
          </View>

          <View style={styles.footer}>
            <Text style={styles.footerText}>
              Don't have a partner account?{' '}
              <Text 
                style={styles.signUpText}
                onPress={() => router.replace('/auth/organizer/sign-up' as any)}
              >
                Sign Up
              </Text>
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },
  scrollContent: { paddingHorizontal: 24, paddingBottom: 40 },
  backButton: { marginTop: 10, width: 40, height: 40, justifyContent: 'center' },
  logoWrapper: { alignItems: 'center', marginTop: 20, marginBottom: 32 },
  header: { marginBottom: 32 },
  title: { fontFamily: 'Outfit_700Bold', fontSize: 28, color: 'white' },
  subtitle: { fontFamily: 'Inter_400Regular', fontSize: 15, color: Colors.textSecondary, marginTop: 8 },
  form: { width: '100%' },
  forgotPassword: { alignSelf: 'flex-end', marginBottom: 24 },
  forgotPasswordText: { fontFamily: 'Inter_500Medium', fontSize: 14, color: Colors.accent },
  signInButton: { marginBottom: 16 },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 59, 48, 0.1)',
    padding: 12,
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: Colors.error,
    marginTop: 8,
  },
  errorText: { fontFamily: 'Inter_400Regular', fontSize: 14, color: Colors.error, marginLeft: 8, flex: 1 },
  divider: { flexDirection: 'row', alignItems: 'center', marginVertical: 32 },
  line: { flex: 1, height: 1, backgroundColor: Colors.border },
  dividerText: { fontFamily: 'Inter_400Regular', fontSize: 14, color: Colors.textMuted, marginHorizontal: 16 },
  socialButtons: { gap: 12, marginBottom: 24 },
  infoNote: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    backgroundColor: Colors.surface, 
    padding: 12, 
    borderRadius: 10,
    marginBottom: 32,
    gap: 8,
  },
  infoNoteText: { fontFamily: 'Inter_400Regular', fontSize: 12, color: Colors.textMuted, flex: 1 },
  footer: { alignItems: 'center' },
  footerText: { fontFamily: 'Inter_400Regular', fontSize: 15, color: Colors.textSecondary },
  signUpText: { fontFamily: 'Outfit_600SemiBold', color: Colors.accent },
});
