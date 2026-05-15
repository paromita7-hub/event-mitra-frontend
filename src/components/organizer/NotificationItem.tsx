import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { Colors } from '../../constants/colors';
import { Notification } from '../../constants/organizerDummyData';
import { useRouter } from 'expo-router';

interface NotificationItemProps {
  notification: Notification;
  onPress?: (id: string, route: string) => void;
}

export const NotificationItem: React.FC<NotificationItemProps> = ({ 
  notification,
  onPress,
}) => {
  const router = useRouter();

  const getIconConfig = (type: Notification['type']) => {
    switch (type) {
      case 'new_booking': return { icon: 'calendar', color: Colors.accent };
      case 'booking_cancelled': return { icon: 'x-circle', color: Colors.error };
      case 'new_enquiry': return { icon: 'message-circle', color: Colors.accentBlue };
      case 'payout_processed': return { icon: 'dollar-sign', color: Colors.success };
      case 'review_received': return { icon: 'star', color: Colors.warning };
      case 'listing_approved': return { icon: 'check-circle', color: Colors.success };
      case 'system_alert': return { icon: 'alert-circle', color: Colors.warning };
      case 'promo': return { icon: 'tag', color: Colors.accentBlue };
      default: return { icon: 'bell', color: Colors.textSecondary };
    }
  };

  const { icon, color } = getIconConfig(notification.type);

  return (
    <TouchableOpacity 
      style={[styles.container, !notification.isRead && styles.unreadContainer]} 
      onPress={() => {
        if (onPress) {
          onPress(notification.id, notification.actionRoute);
          return;
        }
        router.push(notification.actionRoute as any);
      }}
    >
      <View style={[styles.iconBox, { backgroundColor: `${color}15` }]}>
        <Feather name={icon as any} size={20} color={color} />
      </View>
      
      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={[styles.title, { flex: 1 }, !notification.isRead && styles.unreadTitle]} numberOfLines={1}>
            {notification.title}
          </Text>
          {!notification.isRead && <View style={styles.unreadDot} />}
        </View>
        <Text style={styles.message} numberOfLines={2}>{notification.message}</Text>
        <Text style={styles.time}>{new Date(notification.timestamp).toLocaleTimeString()}</Text>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    alignItems: 'center',
  },
  unreadContainer: {
    backgroundColor: 'rgba(230, 81, 0, 0.03)',
  },
  iconBox: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  content: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  title: {
    color: Colors.textSecondary,
    fontSize: 15,
    fontFamily: 'Inter_500Medium',
  },
  unreadTitle: {
    color: 'white',
    fontFamily: 'Inter_600SemiBold',
  },
  message: {
    color: Colors.textSecondary,
    fontSize: 13,
    lineHeight: 18,
    marginBottom: 6,
  },
  time: {
    color: Colors.textMuted,
    fontSize: 11,
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.accent,
  },
});
