import { Tabs } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import { Colors } from '../../../constants/colors';
import { View, Platform, useWindowDimensions } from 'react-native';
import { useResponsive } from '../../../hooks/useResponsive';

export default function OrganizerTabsLayout() {
  const { isLarge, isMedium } = useResponsive();
  const { width } = useWindowDimensions();

  const isFloating = isLarge || isMedium;
  const tabWidthValue = isLarge ? 600 : isMedium ? 500 : width;
  const horizontalPadding = isFloating ? (width - tabWidthValue) / 2 : 0;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: Colors.surface,
          borderTopColor: Colors.border,
          borderTopWidth: 1,
          height: isFloating ? 70 : (Platform.OS === 'ios' ? 88 : 68),
          paddingBottom: isFloating ? 0 : (Platform.OS === 'ios' ? 28 : 12),
          paddingTop: isFloating ? 0 : 12,
          elevation: isFloating ? 5 : 0,
          position: isFloating ? 'absolute' : 'relative',
          bottom: isFloating ? 24 : 0,
          left: isFloating ? horizontalPadding : 0,
          right: isFloating ? horizontalPadding : 0,
          borderRadius: isFloating ? 35 : 0,
          width: isFloating ? tabWidthValue : '100%',
          alignSelf: 'center',
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.3,
          shadowRadius: 10,
        },
        tabBarActiveTintColor: Colors.accent,
        tabBarInactiveTintColor: Colors.textSecondary,
        tabBarLabelStyle: {
          fontFamily: 'Inter_500Medium',
          fontSize: 10,
          marginBottom: isFloating ? 0 : 4,
        },
      }}
    >
      <Tabs.Screen
        name="dashboard"
        options={{
          title: 'Dashboard',
          tabBarIcon: ({ color }) => <Feather name="grid" size={22} color={color} />,
        }}
      />
      <Tabs.Screen
        name="listings"
        options={{
          title: 'Listings',
          tabBarIcon: ({ color }) => <Feather name="layers" size={22} color={color} />,
        }}
      />
      <Tabs.Screen
        name="bookings"
        options={{
          title: 'Bookings',
          tabBarIcon: ({ color }) => <Feather name="calendar" size={22} color={color} />,
        }}
      />
      <Tabs.Screen
        name="analytics"
        options={{
          title: 'Analytics',
          tabBarIcon: ({ color }) => <Feather name="bar-chart-2" size={22} color={color} />,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          tabBarIcon: ({ color }) => <Feather name="user" size={22} color={color} />,
        }}
      />
    </Tabs>
  );
}

