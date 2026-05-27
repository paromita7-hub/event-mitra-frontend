import { Stack } from 'expo-router';
import { Colors } from '../../constants/colors';

export default function AdminLayout() {
  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: Colors.bg } }}>
      <Stack.Screen name="sign-in" />
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="user/[id]" />
      <Stack.Screen name="organizer/[id]" />
      <Stack.Screen name="kyc/[id]" />
      <Stack.Screen name="venue/[id]" />
      <Stack.Screen name="event/[id]" />
      <Stack.Screen name="bookings" />
      <Stack.Screen name="booking/[id]" />
      <Stack.Screen name="events" />
      <Stack.Screen name="tickets" />
      <Stack.Screen name="payouts" />
      <Stack.Screen name="reviews" />
      <Stack.Screen name="disputes" />
      <Stack.Screen name="dispute/[id]" />
      <Stack.Screen name="notifications" />
      <Stack.Screen name="audit-log" />
    </Stack>
  );
}
