import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, KeyboardAvoidingView, Platform, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Colors } from '../../constants/colors';
import { Logo } from '../../components/Logo';
import { AuthInput } from '../../components/auth/AuthInput';
import { AuthButton } from '../../components/auth/AuthButton';
import { useAuth } from '../../constants/authStore';

export default function AdminSignIn() {
  const router = useRouter();
  const { adminLogin } = useAuth();
  const [email, setEmail] = useState('admin@eventmitra.com');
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
    const result = await adminLogin(email, password);
    if (result.success) {
      router.replace('/admin/(tabs)/dashboard' as never);
    } else {
      setError(result.error || 'Access denied. Admin only.');
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
          <View style={styles.logoWrap}><Logo size="md" /></View>
          <View style={styles.badge}><Text style={styles.badgeText}>Admin Portal</Text></View>
          <Animated.View entering={FadeInDown.delay(200)}>
            <Text style={styles.title}>Platform Administration</Text>
            <Text style={styles.subtitle}>Sign in with your admin credentials</Text>
          </Animated.View>
          <View style={styles.form}>
            <AuthInput label="Admin Email" placeholder="admin@eventmitra.com" leftIcon="shield" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" autoFocus />
            <AuthInput label="Password" placeholder="Enter password" leftIcon="lock" value={password} onChangeText={setPassword} secureTextEntry={!showPassword} rightIcon={showPassword ? 'eye-off' : 'eye'} onRightIconPress={() => setShowPassword(!showPassword)} />
            {error ? <View style={styles.errorCard}><Text style={styles.errorText}>{error}</Text></View> : null}
            <AuthButton label="Sign In to Admin Portal" variant="primary" fullWidth onPress={handleSignIn} loading={isLoading} />
          </View>
          <TouchableOpacity onPress={() => router.replace('/auth/welcome' as never)}>
            <Text style={styles.backLink}>← Back to App</Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },
  scroll: { padding: 24, alignItems: 'center' },
  logoWrap: { marginTop: 24, marginBottom: 8 },
  badge: { backgroundColor: Colors.adminBadge, paddingHorizontal: 14, paddingVertical: 6, borderRadius: 100, marginBottom: 24 },
  badgeText: { color: 'white', fontFamily: 'Inter_500Medium', fontSize: 12 },
  title: { color: 'white', fontFamily: 'Outfit_700Bold', fontSize: 24, textAlign: 'center' },
  subtitle: { color: Colors.textSecondary, fontFamily: 'Inter_400Regular', fontSize: 14, textAlign: 'center', marginTop: 8, marginBottom: 32 },
  form: { width: '100%', gap: 4 },
  errorCard: { backgroundColor: 'rgba(255,59,48,0.1)', padding: 12, borderRadius: 12, marginVertical: 8 },
  errorText: { color: Colors.error, fontFamily: 'Inter_500Medium', fontSize: 13 },
  backLink: { color: Colors.textMuted, fontFamily: 'Inter_400Regular', fontSize: 13, marginTop: 32 },
});
