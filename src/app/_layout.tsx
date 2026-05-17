import { DarkTheme, ThemeProvider } from '@react-navigation/native';
import { Stack, useRouter, useSegments } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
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
    const customerOnlyRoots = new Set(['(tabs)', 'booking', 'ticket', 'profile', 'enquiry', 'notifications']);

    if (!isAuthenticated && !inAuthGroup) {
      // Redirect to welcome if not authenticated and not in auth flow
      router.replace('/auth/welcome' as any);
    } else if (isAuthenticated && inAuthGroup) {
      // Redirect to home if authenticated and in auth flow
      if (role === 'organizer') {
        router.replace('/organizer/(tabs)/dashboard' as any);
      } else {
        router.replace('/(tabs)' as any);
      }
    } else if (isAuthenticated && role === 'organizer' && customerOnlyRoots.has(segments[0] || '')) {
      router.replace('/organizer/(tabs)/dashboard' as any);
    } else if (isAuthenticated && role === 'customer' && inOrganizerGroup) {
      router.replace('/(tabs)' as any);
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

function AppShell({ fontsLoaded }: { fontsLoaded: boolean }) {
  const { isLoading } = useAuth();

  useEffect(() => {
    if (fontsLoaded && !isLoading) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded, isLoading]);

  if (!fontsLoaded || isLoading) {
    return null;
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
