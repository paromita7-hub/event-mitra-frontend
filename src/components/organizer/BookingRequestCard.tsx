import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { Colors } from '../../constants/colors';
import { Booking } from '../../constants/organizerDummyData';
import { StatusBadge } from './StatusBadge';

interface BookingRequestCardProps {
  booking: Booking;
  onAccept?: (id: string) => void;
  onDecline?: (id: string) => void;
  onPress?: (id: string) => void;
  compact?: boolean;
}

export const BookingRequestCard: React.FC<BookingRequestCardProps> = ({ 
  booking, onAccept, onDecline, onPress, compact = false 
}) => {
  return (
    <TouchableOpacity 
      style={[styles.card, compact && styles.compactCard]} 
      onPress={() => onPress?.(booking.id)}
      activeOpacity={0.7}
    >
      <View style={styles.header}>
        <View style={styles.customerInfo}>
          <View style={[styles.avatar, { backgroundColor: Colors.accent }]}>
            <Text style={styles.avatarText}>{booking.customerAvatar}</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.customerName} numberOfLines={1}>{booking.customerName}</Text>
            <Text style={styles.venueName} numberOfLines={1}>{booking.venueName}</Text>
          </View>
        </View>
        <StatusBadge status={booking.status} size="sm" />
      </View>

      {!compact && (
        <>
          <View style={styles.detailsGrid}>
            <View style={styles.detailItem}>
              <Feather name="calendar" size={14} color={Colors.accent} />
              <Text style={styles.detailText}>{booking.eventDate}</Text>
            </View>
            <View style={styles.detailItem}>
              <Feather name="users" size={14} color={Colors.accent} />
              <Text style={styles.detailText}>{booking.guestCount} guests</Text>
            </View>
            <View style={styles.detailItem}>
              <Feather name="tag" size={14} color={Colors.accent} />
              <Text style={styles.detailText}>{booking.eventType}</Text>
            </View>
          </View>

          <View style={styles.paymentRow}>
            <View>
              <Text style={styles.amountLabel}>Total Amount</Text>
              <Text style={styles.amountValue}>₹{booking.totalAmount.toLocaleString()}</Text>
            </View>
            <View style={styles.paymentStatus}>
              <Text style={styles.paymentSubtext}>
                Advance: <Text style={{ color: Colors.success }}>₹{booking.advancePaid.toLocaleString()}</Text>
              </Text>
              <Text style={styles.paymentSubtext}>
                Balance: <Text style={{ color: Colors.warning }}>₹{booking.balanceDue.toLocaleString()}</Text>
              </Text>
            </View>
          </View>

          {booking.specialRequests && (
            <Text style={styles.specialRequests} numberOfLines={2}>
              "{booking.specialRequests}"
            </Text>
          )}

          {booking.status === 'Pending Approval' && (
            <View style={styles.actions}>
              <TouchableOpacity 
                style={[styles.actionBtn, styles.declineBtn]} 
                onPress={() => onDecline?.(booking.id)}
              >
                <Feather name="x" size={18} color={Colors.error} />
                <Text style={styles.declineText}>Decline</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.actionBtn, styles.acceptBtn]} 
                onPress={() => onAccept?.(booking.id)}
              >
                <Feather name="check" size={18} color="white" />
                <Text style={styles.acceptText}>Confirm</Text>
              </TouchableOpacity>
            </View>
          )}
        </>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.surface,
    borderRadius: 20,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  compactCard: {
    marginBottom: 12,
    padding: 12,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  customerInfo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 8,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  avatarText: {
    color: 'white',
    fontFamily: 'Outfit_700Bold',
    fontSize: 16,
  },
  customerName: {
    color: 'white',
    fontSize: 16,
    fontFamily: 'Inter_600SemiBold',
  },
  venueName: {
    color: Colors.textSecondary,
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
    marginTop: 2,
  },
  detailsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
    marginBottom: 16,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  detailText: {
    color: 'white',
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
  },
  paymentRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  amountLabel: {
    color: Colors.textSecondary,
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
    marginBottom: 2,
  },
  amountValue: {
    color: 'white',
    fontSize: 18,
    fontFamily: 'Outfit_700Bold',
  },
  paymentStatus: {
    alignItems: 'flex-end',
  },
  paymentSubtext: {
    color: Colors.textSecondary,
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
  },
  specialRequests: {
    color: Colors.textSecondary,
    fontSize: 13,
    fontFamily: 'Inter_400Regular_Italic',
    backgroundColor: 'rgba(255,255,255,0.03)',
    padding: 10,
    borderRadius: 12,
    marginBottom: 16,
  },
  actions: {
    flexDirection: 'row',
    gap: 12,
    flexWrap: 'wrap',
  },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    height: 48,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  declineBtn: {
    borderWidth: 1,
    borderColor: Colors.error,
  },
  acceptBtn: {
    backgroundColor: Colors.accent,
  },
  declineText: {
    color: Colors.error,
    fontFamily: 'Inter_600SemiBold',
    fontSize: 14,
  },
  acceptText: {
    color: 'white',
    fontFamily: 'Inter_600SemiBold',
    fontSize: 14,
  },
});
