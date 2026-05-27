import { Tabs } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import { Colors } from '../../../constants/colors';
import { useWindowDimensions } from 'react-native';
import { useResponsive } from '../../../hooks/useResponsive';
import { useOrganizerTabBarInsets } from '../../../hooks/useOrganizerTabBarInsets';

export default function OrganizerTabsLayout() {
  const { isLarge, isMedium } = useResponsive();
  const { width } = useWindowDimensions();
  const { tabBarStyle, isFloating } = useOrganizerTabBarInsets();

  const tabWidthValue = isLarge ? 600 : isMedium ? 500 : width;
  const horizontalPadding = isFloating ? (width - tabWidthValue) / 2 : 0;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          ...tabBarStyle,
          left: isFloating ? horizontalPadding : 0,
          right: isFloating ? horizontalPadding : 0,
          width: isFloating ? tabWidthValue : '100%',
          alignSelf: 'center',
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
