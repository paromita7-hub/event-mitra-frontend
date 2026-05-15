import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, KeyboardAvoidingView, Platform, TouchableOpacity, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Colors } from '../../../constants/colors';
import { Logo } from '../../../components/Logo';
import { AuthInput } from '../../../components/auth/AuthInput';
import { AuthButton } from '../../../components/auth/AuthButton';
import { PasswordStrength } from '../../../components/auth/PasswordStrength';
import { registerUser } from '../../../services/authApi';
import { getPasswordValidationMessage, isValidEmail } from '../../../utils/authValidation';

export default function CustomerSignUp() {
  const router = useRouter();
  
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    city: '',
    password: '',
    confirmPassword: '',
  });
  const [agreed, setAgreed] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<any>({});

  const handleSignUp = async () => {
    const newErrors: any = {};
    if (!formData.firstName) newErrors.firstName = 'Required';
    if (!formData.lastName) newErrors.lastName = 'Required';
    if (!isValidEmail(formData.email)) newErrors.email = 'Enter a valid email';
    if (formData.phone.length < 10) newErrors.phone = 'Invalid phone';
    const passwordError = getPasswordValidationMessage(formData.password);
    if (passwordError) newErrors.password = passwordError;
    if (formData.password !== formData.confirmPassword) newErrors.confirmPassword = 'Passwords dont match';
    if (!agreed) newErrors.agreed = 'You must agree to terms';

    setErrors(newErrors);

    if (Object.keys(newErrors).length === 0) {
      try {
        setIsLoading(true);
        await registerUser({
          firstName: formData.firstName,
          lastName: formData.lastName,
          email: formData.email,
          password: formData.password,
          phone: formData.phone,
          city: formData.city,
          role: 'customer',
        });

        setIsLoading(false);
        router.push({
          pathname: '/auth/customer/otp-verify' as any,
          params: { email: formData.email, context: 'signup' }
        });
      } catch (error) {
        setIsLoading(false);
        Alert.alert('Sign up failed', error instanceof Error ? error.message : 'Unable to create account.');
      }
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <Feather name="chevron-left" size={24} color="white" />
          </TouchableOpacity>

          <View style={styles.logoWrapper}>
            <Logo size="sm" />
          </View>

          <Animated.View entering={FadeInDown.delay(200)} style={styles.header}>
            <Text style={styles.title}>Create your account ✨</Text>
            <Text style={styles.subtitle}>Join thousands celebrating with EventMitra</Text>
          </Animated.View>

          <View style={styles.form}>
            <View style={styles.row}>
              <View style={styles.flex1}>
                <AuthInput
                  label="First Name"
                  placeholder="John"
                  value={formData.firstName}
                  onChangeText={(t) => setFormData({ ...formData, firstName: t })}
                  error={errors.firstName}
                />
              </View>
              <View style={styles.flex1}>
                <AuthInput
                  label="Last Name"
                  placeholder="Doe"
                  value={formData.lastName}
                  onChangeText={(t) => setFormData({ ...formData, lastName: t })}
                  error={errors.lastName}
                />
              </View>
            </View>

            <AuthInput
              label="Email address"
              placeholder="you@example.com"
              leftIcon="mail"
              keyboardType="email-address"
              value={formData.email}
              onChangeText={(t) => setFormData({ ...formData, email: t })}
              error={errors.email}
            />

            <AuthInput
              label="Phone Number"
              placeholder="+91 XXXXX XXXXX"
              leftIcon="phone"
              keyboardType="phone-pad"
              value={formData.phone}
              onChangeText={(t) => setFormData({ ...formData, phone: t })}
              error={errors.phone}
            />

            <AuthInput
              label="City"
              placeholder="Your city"
              leftIcon="map-pin"
              value={formData.city}
              onChangeText={(t) => setFormData({ ...formData, city: t })}
            />

            <AuthInput
              label="Password"
              placeholder="••••••••"
              leftIcon="lock"
              secureTextEntry
              value={formData.password}
              onChangeText={(t) => setFormData({ ...formData, password: t })}
              error={errors.password}
            />
            
            <PasswordStrength password={formData.password} />

            <AuthInput
              label="Confirm Password"
              placeholder="••••••••"
              leftIcon="lock"
              secureTextEntry
              value={formData.confirmPassword}
              onChangeText={(t) => setFormData({ ...formData, confirmPassword: t })}
              error={errors.confirmPassword}
            />

            <TouchableOpacity 
              style={styles.checkboxRow} 
              onPress={() => setAgreed(!agreed)}
              activeOpacity={0.7}
            >
              <View style={[styles.checkbox, agreed && styles.checkboxChecked]}>
                {agreed && <Feather name="check" size={14} color="white" />}
              </View>
              <Text style={styles.checkboxLabel}>
                I agree to the <Text style={styles.linkText}>Terms of Service</Text> and <Text style={styles.linkText}>Privacy Policy</Text>
              </Text>
            </TouchableOpacity>

            <AuthButton 
              label="Create Account" 
              onPress={handleSignUp} 
              loading={isLoading}
              style={styles.btn}
            />
          </View>

          <TouchableOpacity 
            style={styles.footer}
            onPress={() => router.replace('/auth/customer/sign-in' as any)}
          >
            <Text style={styles.footerText}>
              Already have an account? <Text style={styles.signUpText}>Sign In</Text>
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },
  scrollContent: { paddingHorizontal: 24, paddingBottom: 40 },
  backButton: { marginTop: 10, width: 40, height: 40, justifyContent: 'center' },
  logoWrapper: { alignItems: 'center', marginTop: 10, marginBottom: 24 },
  header: { marginBottom: 24 },
  title: { fontFamily: 'Outfit_700Bold', fontSize: 28, color: 'white' },
  subtitle: { fontFamily: 'Inter_400Regular', fontSize: 15, color: Colors.textSecondary, marginTop: 4 },
  form: { width: '100%' },
  row: { flexDirection: 'row', gap: 8 },
  flex1: { flex: 1 },
  checkboxRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 24 },
  checkbox: { 
    width: 20, 
    height: 20, 
    borderRadius: 6, 
    borderWidth: 1.5, 
    borderColor: Colors.border, 
    backgroundColor: Colors.surface, 
    marginRight: 10,
    justifyContent: 'center',
    alignItems: 'center'
  },
  checkboxChecked: { backgroundColor: Colors.accent, borderColor: Colors.accent },
  checkboxLabel: { fontFamily: 'Inter_400Regular', fontSize: 13, color: Colors.textSecondary, flex: 1 },
  linkText: { color: Colors.accent },
  btn: { marginTop: 8 },
  footer: { alignItems: 'center', marginTop: 32 },
  footerText: { fontFamily: 'Inter_400Regular', fontSize: 15, color: Colors.textSecondary },
  signUpText: { fontFamily: 'Outfit_600SemiBold', color: Colors.accent },
});
