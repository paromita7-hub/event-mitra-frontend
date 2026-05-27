import { DarkTheme, ThemeProvider } from '@react-navigation/native';
import { Stack, useRouter, useSegments } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import 'react-native-reanimated';
import { useFonts, Outfit_700Bold, Outfit_600SemiBold } from '@expo-google-fonts/outfit';
import { 
  Inter_400Regular, 
  Inter_500Medium, 
  Inter_600SemiBold, 
  Inter_700Bold,
  Inter_400Regular_Italic,
  Inter_500Medium_Italic
} from '@expo-google-fonts/inter';
import { Colors } from '../constants/colors';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider, useAuth } from '../constants/authStore';
import { ToastProvider } from '../contexts/ToastContext';
import { WishlistProvider } from '../contexts/WishlistContext';
import { NotificationProvider } from '../contexts/NotificationContext';
import { getAppStatus } from '../services/statusService';
import { Logo } from '../components/Logo';

// Prevent the splash screen from auto-hiding before asset loading is complete.
SplashScreen.preventAutoHideAsync();

function NavigationHandler() {
  const { isAuthenticated, role, isLoading } = useAuth();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    if (isLoading) return;

    const inAuthGroup = segments[0] === 'auth';
    const inOrganizerGroup = segments[0] === 'organizer';
    const inAdminGroup = (segments[0] as string | undefined) === 'admin';
    const customerOnlyRoots = new Set(['(tabs)', 'booking', 'ticket', 'profile', 'enquiry', 'notifications']);

    if (!isAuthenticated && !inAuthGroup) {
      if (inAdminGroup && (segments[1] as string | undefined) === 'sign-in') return;
      router.replace('/auth/welcome' as any);
    } else if (isAuthenticated && inAuthGroup) {
      if (role === 'admin') {
        router.replace('/admin/(tabs)/dashboard' as any);
      } else if (role === 'organizer') {
        router.replace('/organizer/(tabs)/dashboard' as any);
      } else {
        router.replace('/(tabs)' as any);
      }
    } else if (isAuthenticated && role === 'admin' && !inAdminGroup) {
      router.replace('/admin/(tabs)/dashboard' as any);
    } else if (isAuthenticated && role === 'organizer' && customerOnlyRoots.has(segments[0] || '')) {
      router.replace('/organizer/(tabs)/dashboard' as any);
    } else if (isAuthenticated && role === 'customer' && (inOrganizerGroup || inAdminGroup)) {
      router.replace('/(tabs)' as any);
    } else if (isAuthenticated && role === 'organizer' && inAdminGroup) {
      router.replace('/organizer/(tabs)/dashboard' as any);
    }
  }, [isAuthenticated, role, segments, isLoading, router]);

  if (isLoading) {
    return null;
  }

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: Colors.bg },
      }}
    >
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="auth" options={{ headerShown: false }} />
      <Stack.Screen name="organizer" options={{ headerShown: false }} />
      <Stack.Screen name="admin" options={{ headerShown: false }} />
      <Stack.Screen name="search" options={{ animation: 'fade_from_bottom' }} />
      <Stack.Screen name="venue/[id]" options={{ presentation: 'modal' }} />
      <Stack.Screen name="venue/[id]/reviews" options={{ presentation: 'card' }} />
      <Stack.Screen name="event/[id]" options={{ presentation: 'modal' }} />
      <Stack.Screen name="event/[id]/reviews" options={{ presentation: 'card' }} />
      <Stack.Screen name="notifications" options={{ presentation: 'card' }} />
      <Stack.Screen name="booking/[id]" options={{ presentation: 'card' }} />
      <Stack.Screen name="ticket/[id]" options={{ presentation: 'card' }} />
      <Stack.Screen name="profile/personal-details" options={{ presentation: 'card' }} />
      <Stack.Screen name="profile/promos" options={{ presentation: 'card' }} />
      <Stack.Screen name="enquiry/new" options={{ presentation: 'card' }} />
    </Stack>
  );
}

export default function RootLayout() {
  const [loaded] = useFonts({
    Outfit_700Bold,
    Outfit_600SemiBold,
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
    Inter_400Regular_Italic,
    Inter_500Medium_Italic,
  });

  return (
    <SafeAreaProvider>
      <AuthProvider>
        <AppShell fontsLoaded={loaded} />
      </AuthProvider>
    </SafeAreaProvider>
  );
}

function MaintenanceScreen() {
  return (
    <View style={maintenanceStyles.container}>
      <Logo size="lg" />
      <Text style={maintenanceStyles.title}>EventMitra is under maintenance</Text>
      <Text style={maintenanceStyles.subtitle}>
        We&apos;ll be back shortly. Thank you for your patience.
      </Text>
    </View>
  );
}

function AppShell({ fontsLoaded }: { fontsLoaded: boolean }) {
  const { isLoading, role } = useAuth();
  const [maintenanceMode, setMaintenanceMode] = useState(false);

  useEffect(() => {
    if (fontsLoaded && !isLoading) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded, isLoading]);

  useEffect(() => {
    if (!fontsLoaded || isLoading) return;
    void getAppStatus()
      .then((s) => setMaintenanceMode(s.maintenanceMode))
      .catch(() => setMaintenanceMode(false));
  }, [fontsLoaded, isLoading]);

  if (!fontsLoaded || isLoading) {
    return null;
  }

  if (maintenanceMode && role !== 'admin') {
    return <MaintenanceScreen />;
  }

  return (
    <ToastProvider>
      <NotificationProvider>
        <WishlistProvider>
          <ThemeProvider value={DarkTheme}>
            <NavigationHandler />
            <StatusBar style="light" />
          </ThemeProvider>
        </WishlistProvider>
      </NotificationProvider>
    </ToastProvider>
  );
}

const maintenanceStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.bg,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
  },
  title: {
    color: 'white',
    fontFamily: 'Outfit_700Bold',
    fontSize: 22,
    marginTop: 24,
    textAlign: 'center',
  },
  subtitle: {
    color: Colors.textSecondary,
    fontSize: 15,
    marginTop: 12,
    textAlign: 'center',
    lineHeight: 22,
  },
});
