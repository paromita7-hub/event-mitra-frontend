import React, { useCallback, useMemo, useState } from 'react';
import {
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';

import { Colors } from '../constants/colors';
import { notificationService } from '../services/notificationService';
import type { NotificationItem } from '../types/customer';
import { formatRelativeTime } from '../utils/format';
import { AuthButton } from '../components/auth/AuthButton';
import { ListSkeleton } from '../components/SkeletonLoader';
import { useNotificationContext } from '../contexts/NotificationContext';

type NotificationRow =
  | { type: 'header'; id: string; label: string }
  | { type: 'item'; id: string; notification: NotificationItem };

const groupLabelForDate = (value: string) => {
  const date = new Date(value);
  const now = new Date();
  const startToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startTarget = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const diffDays = Math.round((startToday.getTime() - startTarget.getTime()) / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) return 'This Week';
  return 'Earlier';
};

export default function NotificationsScreen() {
  const insets = useSafeAreaInsets();
  const { refreshUnreadCount, decrementUnread, clearAll } = useNotificationContext();
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [page, setPage] = useState(1);
  const [hasNextPage, setHasNextPage] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadNotifications = useCallback(async (nextPage = 1, append = false) => {
    try {
      setError(null);
      if (append) {
        setLoadingMore(true);
      } else {
        setIsLoading(true);
      }

      const result = await notificationService.getNotifications({ page: nextPage, limit: 20 });
      setNotifications((current) => (append ? [...current, ...result.notifications] : result.notifications));
      setPage(nextPage);
      setHasNextPage(Boolean(result.pagination?.hasNext));
      await refreshUnreadCount();
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'Unable to load notifications.');
    } finally {
      setIsLoading(false);
      setLoadingMore(false);
      setRefreshing(false);
    }
  }, [refreshUnreadCount]);

  useFocusEffect(
    useCallback(() => {
      void loadNotifications();
    }, [loadNotifications]),
  );

  const rows = useMemo<NotificationRow[]>(() => {
    const grouped = notifications.reduce<Record<string, NotificationItem[]>>((acc, notification) => {
      const label = groupLabelForDate(notification.createdAt);
      acc[label] = acc[label] || [];
      acc[label].push(notification);
      return acc;
    }, {});

    return ['Today', 'Yesterday', 'This Week', 'Earlier'].flatMap((label) => {
      const items = grouped[label] || [];
      if (!items.length) return [];
      return [
        { type: 'header' as const, id: `header-${label}`, label },
        ...items.map((notification) => ({
          type: 'item' as const,
          id: notification.id,
          notification,
        })),
      ];
    });
  }, [notifications]);

  const handleOpenNotification = async (notification: NotificationItem) => {
    if (!notification.isRead) {
      await notificationService.markRead(notification.id);
      decrementUnread();
      setNotifications((current) =>
        current.map((item) => (item.id === notification.id ? { ...item, isRead: true } : item)),
      );
    }

    if (notification.actionRoute) {
      router.push(notification.actionRoute as any);
    }
  };

  const handleDelete = async (id: string) => {
    await notificationService.deleteNotification(id);
    setNotifications((current) => current.filter((item) => item.id !== id));
    await refreshUnreadCount();
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top + 10 }]}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Feather name="chevron-left" size={24} color="white" />
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={styles.title}>Notifications</Text>
          <Text style={styles.subtitle}>{notifications.filter((item) => !item.isRead).length} unread</Text>
        </View>
        <TouchableOpacity
          onPress={async () => {
            await notificationService.markAllRead();
            setNotifications((current) => current.map((item) => ({ ...item, isRead: true })));
            clearAll();
          }}>
          <Text style={styles.markAll}>Mark all read</Text>
        </TouchableOpacity>
      </View>

      {isLoading ? <ListSkeleton count={6} cardHeight={88} /> : null}

      {!isLoading && error ? (
        <View style={styles.centerState}>
          <Feather name="alert-circle" size={48} color={Colors.error} />
          <Text style={styles.centerText}>{error}</Text>
          <AuthButton label="Try Again" onPress={() => void loadNotifications()} variant="secondary" />
        </View>
      ) : null}

      {!isLoading && !error && rows.length === 0 ? (
        <View style={styles.centerState}>
          <Feather name="bell" size={48} color={Colors.textMuted} />
          <Text style={styles.centerTitle}>You're all caught up!</Text>
          <Text style={styles.centerText}>No notifications yet.</Text>
        </View>
      ) : null}

      {!isLoading && !error && rows.length > 0 ? (
        <FlatList
          data={rows}
          keyExtractor={(item) => item.id}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => {
                setRefreshing(true);
                void loadNotifications();
              }}
              tintColor={Colors.accent}
              colors={[Colors.accent]}
            />
          }
          onEndReached={() => {
            if (hasNextPage && !loadingMore) void loadNotifications(page + 1, true);
          }}
          onEndReachedThreshold={0.3}
          renderItem={({ item }) => {
            if (item.type === 'header') {
              return <Text style={styles.groupHeader}>{item.label}</Text>;
            }

            const notification = item.notification;
            return (
              <View style={[styles.row, !notification.isRead && styles.unreadRow]}>
                <TouchableOpacity style={styles.rowTouch} onPress={() => void handleOpenNotification(notification)}>
                  <View style={styles.iconWrap}>
                    <Feather name="bell" size={18} color={notification.isRead ? Colors.textSecondary : Colors.accent} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.rowTitle, !notification.isRead && styles.unreadTitle]}>{notification.title}</Text>
                    <Text style={styles.rowMessage}>{notification.message}</Text>
                    <Text style={styles.rowTime}>{formatRelativeTime(notification.createdAt)}</Text>
                  </View>
                </TouchableOpacity>
                <TouchableOpacity style={styles.deleteBtn} onPress={() => void handleDelete(notification.id)}>
                  <Feather name="trash-2" size={16} color={Colors.textMuted} />
                </TouchableOpacity>
              </View>
            );
          }}
          ListFooterComponent={loadingMore ? <Text style={styles.loadingMore}>Loading more...</Text> : null}
          contentContainerStyle={{ paddingBottom: 30 }}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingBottom: 14 },
  backBtn: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center', backgroundColor: Colors.surface, marginRight: 12 },
  title: { color: Colors.textPrimary, fontFamily: 'Outfit_700Bold', fontSize: 28 },
  subtitle: { color: Colors.textSecondary, fontFamily: 'Inter_400Regular', fontSize: 13, marginTop: 2 },
  markAll: { color: Colors.accent, fontFamily: 'Inter_600SemiBold', fontSize: 13 },
  groupHeader: { color: Colors.textMuted, fontFamily: 'Inter_700Bold', fontSize: 12, textTransform: 'uppercase', letterSpacing: 1, paddingHorizontal: 16, paddingVertical: 12 },
  row: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: Colors.border },
  unreadRow: { backgroundColor: 'rgba(230,81,0,0.05)' },
  rowTouch: { flexDirection: 'row', flex: 1 },
  iconWrap: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center', backgroundColor: Colors.surfaceHigh, marginRight: 12 },
  rowTitle: { color: Colors.textSecondary, fontFamily: 'Inter_500Medium', fontSize: 15 },
  unreadTitle: { color: Colors.textPrimary, fontFamily: 'Inter_600SemiBold' },
  rowMessage: { color: Colors.textSecondary, fontFamily: 'Inter_400Regular', fontSize: 13, lineHeight: 18, marginTop: 4 },
  rowTime: { color: Colors.textMuted, fontFamily: 'Inter_400Regular', fontSize: 11, marginTop: 6 },
  deleteBtn: { padding: 10 },
  centerState: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24, gap: 12 },
  centerTitle: { color: Colors.textPrimary, fontFamily: 'Outfit_700Bold', fontSize: 24 },
  centerText: { color: Colors.textSecondary, fontFamily: 'Inter_500Medium', fontSize: 14, textAlign: 'center' },
  loadingMore: { color: Colors.textSecondary, fontFamily: 'Inter_500Medium', fontSize: 13, textAlign: 'center', paddingVertical: 16 },
});
