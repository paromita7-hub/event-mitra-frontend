import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { Colors } from '../../constants/colors';
import { Enquiry } from '../../constants/organizerDummyData';
import { StatusBadge } from './StatusBadge';

interface EnquiryCardProps {
  enquiry: Enquiry;
  onReply?: (id: string) => void;
  onConvert?: (id: string) => void;
  onClose?: (id: string) => void;
}

export const EnquiryCard: React.FC<EnquiryCardProps> = ({ 
  enquiry, onReply, onConvert, onClose 
}) => {
  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View style={styles.customerRow}>
          <View style={[styles.avatar, { backgroundColor: Colors.surfaceHigh }]}>
            <Text style={styles.avatarText}>{enquiry.customerName.charAt(0)}</Text>
          </View>
          <View style={{ flex: 1 }}>
            <View style={styles.nameRow}>
              <Text style={styles.customerName} numberOfLines={1}>{enquiry.customerName}</Text>
              <StatusBadge status={enquiry.status} size="sm" />
            </View>
            <Text style={styles.receivedAt}>Received {new Date(enquiry.receivedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</Text>
          </View>
        </View>
      </View>

      <View style={styles.details}>
        <View style={styles.badgeRow}>
          <View style={styles.typeBadge}>
            <Text style={styles.typeBadgeText}>{enquiry.eventType}</Text>
          </View>
          <View style={styles.detailItem}>
            <Feather name="calendar" size={14} color={Colors.accent} />
            <Text style={styles.detailText}>{enquiry.preferredDate}</Text>
          </View>
          <View style={styles.detailItem}>
            <Feather name="users" size={14} color={Colors.accent} />
            <Text style={styles.detailText}>{enquiry.guestCount}</Text>
          </View>
        </View>

        <Text style={styles.budget}>Budget: <Text style={{ color: 'white' }}>{enquiry.budget}</Text></Text>
        <Text style={styles.message} numberOfLines={3}>"{enquiry.message}"</Text>
      </View>

      <View style={styles.footer}>
        <TouchableOpacity 
          style={[styles.btn, styles.primaryBtn]} 
          onPress={() => onReply?.(enquiry.id)}
        >
          <Text style={styles.primaryBtnText}>Reply</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.btn, styles.secondaryBtn]} 
          onPress={() => onConvert?.(enquiry.id)}
        >
          <Text style={styles.secondaryBtnText}>Convert to Booking</Text>
        </TouchableOpacity>
      </View>
      
      <TouchableOpacity 
        style={styles.closeBtn} 
        onPress={() => onClose?.(enquiry.id)}
      >
        <Text style={styles.closeBtnText}>Close Enquiry</Text>
      </TouchableOpacity>
    </View>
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
  header: {
    marginBottom: 16,
  },
  customerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    color: 'white',
    fontFamily: 'Outfit_700Bold',
    fontSize: 16,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
  },
  customerName: {
    color: 'white',
    fontSize: 16,
    fontFamily: 'Inter_600SemiBold',
  },
  receivedAt: {
    color: Colors.textSecondary,
    fontSize: 12,
    marginTop: 2,
  },
  details: {
    marginBottom: 20,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 12,
    flexWrap: 'wrap',
  },
  typeBadge: {
    backgroundColor: 'rgba(91, 141, 239, 0.1)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  typeBadgeText: {
    color: Colors.accentBlue,
    fontSize: 12,
    fontFamily: 'Inter_600SemiBold',
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  detailText: {
    color: 'white',
    fontSize: 13,
  },
  budget: {
    color: Colors.textSecondary,
    fontSize: 13,
    marginBottom: 8,
  },
  message: {
    color: Colors.textSecondary,
    fontSize: 13,
    fontFamily: 'Inter_400Regular_Italic',
    lineHeight: 18,
  },
  footer: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
  },
  btn: {
    flex: 1,
    height: 42,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  primaryBtn: {
    backgroundColor: Colors.accent,
  },
  secondaryBtn: {
    borderWidth: 1,
    borderColor: Colors.accent,
  },
  primaryBtnText: {
    color: 'white',
    fontFamily: 'Inter_600SemiBold',
    fontSize: 14,
  },
  secondaryBtnText: {
    color: Colors.accent,
    fontFamily: 'Inter_600SemiBold',
    fontSize: 14,
  },
  closeBtn: {
    alignSelf: 'center',
  },
  closeBtnText: {
    color: Colors.textMuted,
    fontSize: 12,
    fontFamily: 'Inter_500Medium',
  },
});
