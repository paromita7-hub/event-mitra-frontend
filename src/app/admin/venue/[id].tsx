import React, { useCallback, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, Switch } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors } from '../../../constants/colors';
import { AdminScreenHeader } from '../../../components/admin/AdminScreenHeader';
import { StatusBadge } from '../../../components/admin/StatusHelpers';
import { RejectReasonSheet } from '../../../components/admin/RejectReasonSheet';
import * as adminService from '../../../services/adminService';
import { useToast } from '../../../contexts/ToastContext';
import type { AdminVenue } from '../../../types/admin';

export default function AdminVenueDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { showToast } = useToast();
  const [venue, setVenue] = useState<AdminVenue | null>(null);
  const [rejectOpen, setRejectOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const load = useCallback(async () => {
    if (!id) return;
    const d = await adminService.getVenueById(id);
    setVenue(d.venue as AdminVenue);
  }, [id]);

  React.useEffect(() => { void load(); }, [load]);

  if (!venue) {
    return (
      <SafeAreaView style={styles.container}>
        <ActivityIndicator color={Colors.accent} />
      </SafeAreaView>
    );
  }

  const organizerId =
    venue.organizer && typeof venue.organizer === 'object' ? venue.organizer._id : undefined;

  return (
    <SafeAreaView style={styles.container}>
      <AdminScreenHeader title={venue.name} showBack />
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
        <StatusBadge status={venue.status} />
        <Text style={styles.muted}>{venue.city} · {venue.address}</Text>

        {venue.rejectionReason ? (
          <View style={styles.rejectCard}>
            <Text style={styles.rejectTitle}>Rejection reason</Text>
            <Text style={styles.rejectText}>{venue.rejectionReason}</Text>
          </View>
        ) : null}

        <View style={styles.row}>
          <Text style={styles.label}>Featured</Text>
          <Switch
            value={!!venue.isFeatured}
            onValueChange={async (v) => {
              await adminService.featureVenue(String(id), v, !!venue.isTopPick);
              showToast(v ? 'Featured' : 'Unfeatured', 'success');
              void load();
            }}
            trackColor={{ true: Colors.accent }}
          />
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>Top pick</Text>
          <Switch
            value={!!venue.isTopPick}
            onValueChange={async (v) => {
              await adminService.featureVenue(String(id), !!venue.isFeatured, v);
              showToast(v ? 'Top pick enabled' : 'Top pick removed', 'success');
              void load();
            }}
            trackColor={{ true: Colors.accent }}
          />
        </View>

        {venue.status === 'under_review' && (
          <>
            <TouchableOpacity
              style={styles.btn}
              disabled={loading}
              onPress={async () => {
                setLoading(true);
                try {
                  await adminService.approveVenue(String(id));
                  showToast('Approved', 'success');
                  router.back();
                } catch (e) {
                  showToast(e instanceof Error ? e.message : 'Failed', 'error');
                } finally {
                  setLoading(false);
                }
              }}
            >
              <Text style={styles.btnText}>Approve Venue</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.outlineWarn} onPress={() => setRejectOpen(true)}>
              <Text style={styles.outlineWarnText}>Reject Venue</Text>
            </TouchableOpacity>
          </>
        )}

        <TouchableOpacity
          style={styles.outline}
          onPress={async () => {
            await adminService.suspendVenue(String(id));
            showToast('Suspended', 'success');
            void load();
          }}
        >
          <Text style={styles.outlineText}>Suspend</Text>
        </TouchableOpacity>

        {organizerId ? (
          <TouchableOpacity onPress={() => router.push(`/admin/organizer/${organizerId}` as never)}>
            <Text style={styles.link}>View Organizer →</Text>
          </TouchableOpacity>
        ) : null}
      </ScrollView>

      <RejectReasonSheet
        visible={rejectOpen}
        title="Reject venue"
        onClose={() => setRejectOpen(false)}
        onConfirm={async (reason) => {
          await adminService.rejectVenue(String(id), reason);
          showToast('Rejected', 'success');
          router.back();
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },
  muted: { color: Colors.textSecondary, marginTop: 12 },
  rejectCard: {
    marginTop: 16,
    padding: 14,
    backgroundColor: Colors.surface,
    borderLeftWidth: 3,
    borderLeftColor: Colors.error,
    borderRadius: 12,
  },
  rejectTitle: { color: Colors.error, fontFamily: 'Inter_600SemiBold', fontSize: 12 },
  rejectText: { color: Colors.warning, marginTop: 6, fontSize: 13 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 16 },
  label: { color: 'white', fontFamily: 'Inter_500Medium' },
  btn: { marginTop: 24, backgroundColor: Colors.accent, padding: 14, borderRadius: 12, alignItems: 'center' },
  btnText: { color: 'white', fontFamily: 'Inter_600SemiBold' },
  outlineWarn: { marginTop: 8, padding: 14, borderRadius: 12, borderWidth: 1, borderColor: Colors.error, alignItems: 'center' },
  outlineWarnText: { color: Colors.error, fontFamily: 'Inter_600SemiBold' },
  outline: { marginTop: 8, padding: 14, borderRadius: 12, borderWidth: 1, borderColor: Colors.warning, alignItems: 'center' },
  outlineText: { color: Colors.warning },
  link: { color: Colors.accent, marginTop: 16, textAlign: 'center' },
});
