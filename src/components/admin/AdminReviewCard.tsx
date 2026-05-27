import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Colors } from '../../constants/colors';
import { StarRating } from '../StarRating';

type Props = { review: Record<string, unknown>; onRemove: () => void };

const entityName = (review: Record<string, unknown>) => {
  if (review.venue && typeof review.venue === 'object') return String((review.venue as { name?: string }).name);
  if (review.publicEvent && typeof review.publicEvent === 'object') return String((review.publicEvent as { title?: string }).title);
  return 'Entity';
};

export const AdminReviewCard: React.FC<Props> = ({ review, onRemove }) => (
  <View style={[styles.wrap, review.isRemoved ? styles.removed : null]}>
    {review.isRemoved ? <Text style={styles.removedBadge}>REMOVED</Text> : null}
    <Text style={styles.entity}>{entityName(review)} · {String(review.entityType)}</Text>
    <StarRating rating={Number(review.rating || 0)} size={14} />
    <Text style={styles.text}>{String(review.text || '')}</Text>
    {!review.isRemoved ? (
      <TouchableOpacity onPress={onRemove}><Text style={styles.remove}>Remove Review</Text></TouchableOpacity>
    ) : null}
  </View>
);

const styles = StyleSheet.create({
  wrap: { marginBottom: 16, padding: 12, borderRadius: 12, backgroundColor: Colors.surface },
  removed: { opacity: 0.75, borderWidth: 1, borderColor: Colors.error },
  removedBadge: { color: Colors.error, fontFamily: 'Inter_700Bold', fontSize: 10, marginBottom: 6 },
  entity: { color: Colors.adminBadge, fontFamily: 'Inter_600SemiBold', fontSize: 12, marginBottom: 6 },
  text: { color: Colors.textSecondary, fontSize: 14, marginTop: 8, fontFamily: 'Inter_400Regular' },
  remove: { color: Colors.error, fontFamily: 'Inter_600SemiBold', fontSize: 13, marginTop: 8 },
});
