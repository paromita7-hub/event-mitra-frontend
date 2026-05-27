import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Image, StyleSheet } from 'react-native';
import { Colors } from '../../constants/colors';
import { StatusBadge } from './StatusHelpers';
import { formatINR } from '../../utils/adminFormat';
import { RejectReasonSheet } from './RejectReasonSheet';

type Venue = Record<string, unknown>;
type Props = {
  venue: Venue;
  compact?: boolean;
  onPress?: () => void;
  onApprove?: (id: string) => void;
  onReject?: (id: string, reason: string) => void;
};

const str = (v: unknown) => (typeof v === 'string' ? v : '');
const num = (v: unknown) => (typeof v === 'number' ? v : 0);
const orgName = (organizer: unknown) => {
  if (!organizer || typeof organizer !== 'object') return 'Organizer';
  const o = organizer as { firstName?: string; lastName?: string };
  return `${o.firstName || ''} ${o.lastName || ''}`.trim() || 'Organizer';
};

export const VenueApprovalCard: React.FC<Props> = ({ venue, compact, onPress, onApprove, onReject }) => {
  const [rejectOpen, setRejectOpen] = useState(false);
  const id = str(venue._id);
  const status = str(venue.status);
  const isPending = status === 'under_review';

  return (
    <>
      <TouchableOpacity style={[styles.card, compact && styles.compact]} onPress={onPress} activeOpacity={onPress ? 0.85 : 1}>
        {!!venue.coverImage && <Image source={{ uri: str(venue.coverImage) }} style={styles.image} />}
        <View style={styles.body}>
          <Text style={styles.name}>{str(venue.name)}</Text>
          <Text style={styles.muted}>{orgName(venue.organizer)} · {str(venue.city)}</Text>
          <View style={styles.row}>
            <StatusBadge status={status.replace('_', ' ')} size="sm" />
            {venue.isFeatured ? <Text style={styles.featured}>⭐ Featured</Text> : null}
          </View>
          {!compact && <Text style={styles.price}>{formatINR(num(venue.pricePerEvent))} · {num(venue.capacity)} guests</Text>}
          {isPending && onApprove && onReject && (
            <View style={styles.actions}>
              <TouchableOpacity style={styles.approve} onPress={() => onApprove(id)}><Text style={styles.approveText}>✓ Approve</Text></TouchableOpacity>
              <TouchableOpacity style={styles.reject} onPress={() => setRejectOpen(true)}><Text style={styles.rejectText}>✗ Reject</Text></TouchableOpacity>
            </View>
          )}
        </View>
      </TouchableOpacity>
      <RejectReasonSheet visible={rejectOpen} title={`Reject ${str(venue.name)}`} onClose={() => setRejectOpen(false)} onConfirm={(r) => { setRejectOpen(false); onReject?.(id, r); }} />
    </>
  );
};

const styles = StyleSheet.create({
  card: { flexDirection: 'row', backgroundColor: Colors.surface, borderRadius: 16, padding: 12, marginBottom: 10, borderWidth: 1, borderColor: Colors.border, gap: 12 },
  compact: { width: 280 },
  image: { width: 80, height: 80, borderRadius: 12 },
  body: { flex: 1 },
  name: { color: 'white', fontFamily: 'Outfit_600SemiBold', fontSize: 15 },
  muted: { color: Colors.textSecondary, fontSize: 12, marginTop: 2 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 6 },
  featured: { color: Colors.accent, fontSize: 11, fontFamily: 'Inter_500Medium' },
  price: { color: Colors.textMuted, fontSize: 11, marginTop: 4 },
  actions: { flexDirection: 'row', gap: 8, marginTop: 10 },
  approve: { backgroundColor: Colors.accent, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8 },
  approveText: { color: 'white', fontFamily: 'Inter_600SemiBold', fontSize: 12 },
  reject: { borderWidth: 1, borderColor: Colors.error, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8 },
  rejectText: { color: Colors.error, fontFamily: 'Inter_600SemiBold', fontSize: 12 },
});
