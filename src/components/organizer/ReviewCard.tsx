import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { Colors } from '../../constants/colors';
import { Review } from '../../constants/organizerDummyData';
import { StarRating } from '../StarRating';

interface ReviewCardProps {
  review: Review;
  onReply?: (id: string) => void;
}

export const ReviewCard: React.FC<ReviewCardProps> = ({ 
  review, onReply 
}) => {
  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View style={[styles.customerRow, { flex: 1 }]}>
          <View style={[styles.avatar, { backgroundColor: Colors.accent }]}>
            <Text style={styles.avatarText}>{review.initials}</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.customerName}>{review.customerName}</Text>
            <View style={styles.metaRow}>
              <Text style={styles.metaText}>{new Date(review.date).toLocaleDateString()}</Text>
              <View style={styles.dot} />
              <View style={styles.verifiedRow}>
                <Feather name="check-circle" size={12} color={Colors.success} />
                <Text style={styles.verifiedText}>Verified Booking</Text>
              </View>
            </View>
          </View>
        </View>
        <StarRating rating={review.rating} size={14} />
      </View>

      <View style={styles.eventInfo}>
        <Text style={styles.eventText} numberOfLines={1}>{review.venueName} · {review.eventType}</Text>
      </View>

      <Text style={styles.reviewText}>"{review.text}"</Text>

      {review.organizerReply ? (
        <View style={styles.replyBlock}>
          <View style={styles.replyHeader}>
            <Text style={styles.replyLabel}>Your Reply</Text>
            <TouchableOpacity onPress={() => onReply?.(review.id)}>
              <Feather name="edit-2" size={12} color={Colors.accent} />
            </TouchableOpacity>
          </View>
          <Text style={styles.replyText}>{review.organizerReply}</Text>
        </View>
      ) : (
        <TouchableOpacity 
          style={styles.replyBtn} 
          onPress={() => onReply?.(review.id)}
        >
          <Feather name="corner-up-right" size={16} color={Colors.accent} />
          <Text style={styles.replyBtnText}>Reply to this review</Text>
        </TouchableOpacity>
      )}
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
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
  customerName: {
    color: 'white',
    fontSize: 16,
    fontFamily: 'Inter_600SemiBold',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 2,
  },
  metaText: {
    color: Colors.textSecondary,
    fontSize: 12,
  },
  dot: {
    width: 2,
    height: 2,
    borderRadius: 1,
    backgroundColor: Colors.textMuted,
  },
  verifiedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  verifiedText: {
    color: Colors.success,
    fontSize: 11,
    fontFamily: 'Inter_500Medium',
  },
  eventInfo: {
    marginBottom: 12,
  },
  eventText: {
    color: Colors.textMuted,
    fontSize: 12,
    fontFamily: 'Inter_500Medium',
  },
  reviewText: {
    color: 'white',
    fontSize: 14,
    lineHeight: 20,
    fontFamily: 'Inter_400Regular',
    marginBottom: 16,
  },
  replyBlock: {
    backgroundColor: 'rgba(255,255,255,0.03)',
    borderRadius: 12,
    padding: 12,
    borderLeftWidth: 3,
    borderLeftColor: Colors.accent,
  },
  replyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  replyLabel: {
    color: Colors.accent,
    fontSize: 12,
    fontFamily: 'Inter_600SemiBold',
  },
  replyText: {
    color: Colors.textSecondary,
    fontSize: 13,
    lineHeight: 18,
  },
  replyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  replyBtnText: {
    color: Colors.accent,
    fontSize: 14,
    fontFamily: 'Inter_600SemiBold',
  },
});
