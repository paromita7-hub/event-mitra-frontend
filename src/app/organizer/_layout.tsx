import { Stack } from 'expo-router';
import { Colors } from '../../constants/colors';

export default function OrganizerLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: Colors.bg },
        animation: 'slide_from_right',
      }}
    >
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="venue/[id]" options={{ presentation: 'card' }} />
      <Stack.Screen name="event/[id]" options={{ presentation: 'card' }} />
      <Stack.Screen name="booking/[id]" options={{ presentation: 'card' }} />
      <Stack.Screen name="venue/create" options={{ presentation: 'modal' }} />
      <Stack.Screen name="event/create" options={{ presentation: 'modal' }} />
      <Stack.Screen name="venue/edit/[id]" options={{ presentation: 'modal' }} />
      <Stack.Screen name="event/edit/[id]" options={{ presentation: 'modal' }} />
      <Stack.Screen name="payouts" options={{ presentation: 'card' }} />
      <Stack.Screen name="enquiries" options={{ presentation: 'card' }} />
      <Stack.Screen name="reviews" options={{ presentation: 'card' }} />
      <Stack.Screen name="notifications" options={{ presentation: 'card' }} />
    </Stack>
  );
}
