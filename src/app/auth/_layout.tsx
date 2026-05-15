import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Colors } from '../../constants/colors';

export default function AuthLayout() {
  return (
    <>
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: Colors.bg },
          animation: 'slide_from_right',
          gestureEnabled: true,
        }}
      >
        <Stack.Screen name="welcome" />
        <Stack.Screen name="customer/sign-in" />
        <Stack.Screen name="customer/sign-up" />
        <Stack.Screen name="customer/forgot-password" />
        <Stack.Screen name="customer/otp-verify" />
        <Stack.Screen name="customer/reset-password" />
        <Stack.Screen name="organizer/sign-in" />
        <Stack.Screen name="organizer/sign-up" />
        <Stack.Screen name="organizer/forgot-password" />
        <Stack.Screen name="organizer/otp-verify" />
        <Stack.Screen name="organizer/reset-password" />
      </Stack>
      <StatusBar style="light" />
    </>
  );
}
