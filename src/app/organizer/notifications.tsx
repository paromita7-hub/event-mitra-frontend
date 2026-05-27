import React, { useCallback, useMemo, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useFocusEffect } from '@react-navigation/native';

import { Colors } from '../../constants/colors';
import { NotificationItem } from '../../components/organizer/NotificationItem';
import { getOrganizerNotifications, markAllOrganizerNotificationsRead, markOrganizerNotificationRead, organizerMappers } from '../../services/organizerApi';

import { ResponsiveContainer } from '../../components/ResponsiveContainer';
import { useOrganizerStackScrollPadding } from '../../hooks/useOrganizerTabBarInsets';

export default function NotificationsScreen() {
  const insets = useSafeAreaInsets();
  const scrollPaddingBottom = useOrganizerStackScrollPadding(32);
  const router = useRouter();
  const [notifications, setNotifications] = useState<ReturnType<typeof organizerMappers.mapNotification>[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadNotifications = useCallback(async () => {
    try {
      setError(null);
      const data = await getOrganizerNotifications();
      setNotifications(data.map(organizerMappers.mapNotification));
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'Unable to load notifications.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      setIsLoading(true);
      void loadNotifications();
    }, [loadNotifications]),
  );

  const [todayNotifications, olderNotifications] = useMemo(() => {
    const today = new Date().toDateString();
    const current = notifications.filter((item) => new Date(item.timestamp).toDateString() === today);
    const previous = notifications.filter((item) => new Date(item.timestamp).toDateString() !== today);
    return [current, previous];
  }, [notifications]);

  const handleMarkAllRead = async () => {
    await markAllOrganizerNotificationsRead();
    setNotifications((current) => current.map((item) => ({ ...item, isRead: true })));
  };

  const handleNotificationPress = async (id: string, route: string) => {
    await markOrganizerNotificationRead(id);
    setNotifications((current) =>
      current.map((item) => (item.id === id ? { ...item, isRead: true } : item)),
    );
    router.push(route as any);
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <ResponsiveContainer>
        <View style={styles.header}>
          <View style={styles.headerTop}>
            <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
              <Feather name="arrow-left" size={24} color="white" />
            </TouchableOpacity>
            <TouchableOpacity onPress={() => void handleMarkAllRead()}>
              <Text style={styles.markRead}>Mark all read</Text>
            </TouchableOpacity>
          </View>
          <Text style={styles.title}>Notifications</Text>
        </View>
      </ResponsiveContainer>

      <ScrollView 
        showsVerticalScrollIndicator={false} 
        contentContainerStyle={{ paddingBottom: scrollPaddingBottom }}
      >
        <ResponsiveContainer>
          {isLoading ? (
            <View style={styles.stateWrapper}>
              <ActivityIndicator color={Colors.accent} />
              <Text style={styles.stateText}>Loading notifications...</Text>
            </View>
          ) : error ? (
            <View style={styles.stateWrapper}>
              <Text style={styles.stateText}>{error}</Text>
            </View>
          ) : (
            <>
              {todayNotifications.length > 0 ? (
                <>
                  <View style={styles.groupHeader}>
                    <Text style={styles.groupTitle}>Today</Text>
                  </View>
                  {todayNotifications.map((notification) => (
                    <NotificationItem key={notification.id} notification={notification} onPress={handleNotificationPress} />
                  ))}
                </>
              ) : null}

              {olderNotifications.length > 0 ? (
                <>
                  <View style={styles.groupHeader}>
                    <Text style={styles.groupTitle}>Earlier</Text>
                  </View>
                  {olderNotifications.map((notification) => (
                    <NotificationItem key={notification.id} notification={notification} onPress={handleNotificationPress} />
                  ))}
                </>
              ) : null}
            </>
          )}
        </ResponsiveContainer>
      </ScrollView>
    </View>
  );
}


const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.bg,
  },
  header: {
    paddingVertical: 16,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
  },
  markRead: {
    color: Colors.accent,
    fontSize: 14,
    fontFamily: 'Inter_600SemiBold',
  },
  title: {
    color: 'white',
    fontSize: 28,
    fontFamily: 'Outfit_700Bold',
  },
  groupHeader: {
    paddingVertical: 12,
    backgroundColor: 'rgba(255,255,255,0.02)',
  },
  groupTitle: {
    color: Colors.textMuted,
    fontSize: 12,
    fontFamily: 'Inter_700Bold',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  stateWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  stateText: {
    color: Colors.textSecondary,
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
    textAlign: 'center',
    marginTop: 12,
  },
});
