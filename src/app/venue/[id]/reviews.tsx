import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { FlatList, Modal, RefreshControl, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Feather, Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';

import { Colors } from '../../../constants/colors';
import { reviewService } from '../../../services/reviewService';
import type { CustomerReview } from '../../../types/customer';
import { StarRating } from '../../../components/StarRating';
import { AuthButton } from '../../../components/auth/AuthButton';
import { ListSkeleton } from '../../../components/SkeletonLoader';
import { useAuth } from '../../../constants/authStore';
import { useToast } from '../../../contexts/ToastContext';

export default function VenueReviewsScreen() {
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ id: string; bookingId?: string; write?: string }>();
  const { isAuthenticated, role } = useAuth();
  const { showToast } = useToast();
  const [reviews, setReviews] = useState<CustomerReview[]>([]);
  const [page, setPage] = useState(1);
  const [hasNextPage, setHasNextPage] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showWriteReview, setShowWriteReview] = useState(false);
  const [canReview, setCanReview] = useState(false);
  const [reviewRefId, setReviewRefId] = useState<string | undefined>(undefined);
  const [rating, setRating] = useState(5);
  const [text, setText] = useState('');
  const [saving, setSaving] = useState(false);

  const loadReviews = useCallback(async (nextPage = 1, append = false) => {
    if (!params.id) return;
    try {
      setError(null);
      if (append) setLoadingMore(true);
      else setIsLoading(true);
      const result = await reviewService.getVenueReviews(params.id, { page: nextPage, limit: 10 });
      setReviews((current) => (append ? [...current, ...result.reviews] : result.reviews));
      setPage(nextPage);
      setHasNextPage(Boolean(result.pagination?.hasNext));
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'Unable to load reviews.');
    } finally {
      setIsLoading(false);
      setLoadingMore(false);
      setRefreshing(false);
    }
  }, [params.id]);

  useFocusEffect(
    useCallback(() => {
      void loadReviews();
    }, [loadReviews]),
  );

  useEffect(() => {
    if (!params.id || !isAuthenticated || role !== 'customer') return;
    void reviewService.canReview('venue', params.id, params.bookingId).then((result) => {
      setCanReview(result.canReview);
      setReviewRefId(result.bookingId);
      if (params.write === 'true' && result.canReview) {
        setShowWriteReview(true);
      }
    });
  }, [isAuthenticated, params.bookingId, params.id, params.write, role]);

  const ratingSummary = useMemo(() => {
    const total = reviews.length || 1;
    return [5, 4, 3, 2, 1].map((stars) => ({
      stars,
      percent: Math.round((reviews.filter((review) => review.rating === stars).length / total) * 100),
    }));
  }, [reviews]);
  const averageRating = useMemo(() => {
    if (!reviews.length) return 0;
    return reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length;
  }, [reviews]);

  return (
    <View style={[styles.container, { paddingTop: insets.top + 10 }]}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Feather name="chevron-left" size={24} color="white" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Reviews ({reviews.length})</Text>
      </View>

      <View style={styles.summaryCard}>
        <Text style={styles.summaryRating}>{averageRating.toFixed(1)}</Text>
        <Text style={styles.summarySubtitle}>Overall rating</Text>
        {ratingSummary.map((item) => (
          <View key={item.stars} style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>{item.stars}★</Text>
            <View style={styles.summaryBar}>
              <View style={[styles.summaryFill, { width: `${item.percent}%` }]} />
            </View>
            <Text style={styles.summaryPercent}>{item.percent}%</Text>
          </View>
        ))}
      </View>

      {isLoading ? <ListSkeleton count={5} cardHeight={120} /> : null}
      {!isLoading && error ? (
        <View style={styles.centerState}>
          <Text style={styles.centerText}>{error}</Text>
          <AuthButton label="Try Again" onPress={() => void loadReviews()} variant="secondary" />
        </View>
      ) : null}

      {!isLoading && !error ? (
        <FlatList
          data={reviews}
          keyExtractor={(item) => item.id}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => {
                setRefreshing(true);
                void loadReviews();
              }}
              tintColor={Colors.accent}
              colors={[Colors.accent]}
            />
          }
          onEndReached={() => {
            if (hasNextPage && !loadingMore) void loadReviews(page + 1, true);
          }}
          onEndReachedThreshold={0.3}
          renderItem={({ item }) => (
            <View style={styles.reviewCard}>
              <Text style={styles.reviewName}>{item.customerName}</Text>
              <Text style={styles.reviewMeta}>{item.date}</Text>
              <StarRating rating={item.rating} size={10} />
              <Text style={styles.reviewBody}>{item.text}</Text>
            </View>
          )}
          ListFooterComponent={loadingMore ? <Text style={styles.loadingMore}>Loading more...</Text> : <View style={{ height: canReview ? 80 : 20 }} />}
        />
      ) : null}

      {canReview ? (
        <TouchableOpacity style={[styles.fab, { bottom: insets.bottom + 20 }]} onPress={() => setShowWriteReview(true)}>
          <Text style={styles.fabText}>Write a Review</Text>
        </TouchableOpacity>
      ) : null}

      <Modal visible={showWriteReview} transparent animationType="slide" onRequestClose={() => setShowWriteReview(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Write a Review</Text>
            <View style={styles.starRow}>
              {[1, 2, 3, 4, 5].map((value) => (
                <TouchableOpacity key={value} onPress={() => setRating(value)}>
                  <Ionicons
                    name={value <= rating ? 'star' : 'star-outline'}
                    size={26}
                    color={value <= rating ? Colors.accent : Colors.textMuted}
                  />
                </TouchableOpacity>
              ))}
            </View>
            <TextInput
              value={text}
              onChangeText={setText}
              multiline
              maxLength={500}
              placeholder="Share your experience..."
              placeholderTextColor={Colors.textMuted}
              style={styles.textArea}
            />
            <Text style={styles.counter}>{text.length} / 500</Text>
            <AuthButton
              label="Submit Review"
              loading={saving}
              onPress={async () => {
                if (text.trim().length < 20 || !params.id) {
                  showToast('Please write at least 20 characters.', 'error');
                  return;
                }
                try {
                  setSaving(true);
                  await reviewService.createReview({
                    entityType: 'venue',
                    entityId: params.id,
                    rating,
                    text: text.trim(),
                    bookingId: reviewRefId,
                  });
                  setShowWriteReview(false);
                  setText('');
                  showToast('Review submitted', 'success');
                  await loadReviews();
                } catch (saveError) {
                  const message =
                    saveError instanceof Error ? saveError.message : 'Unable to submit review.';
                  if (message.toLowerCase().includes('already reviewed')) {
                    setShowWriteReview(false);
                    setCanReview(false);
                    showToast(message, 'info');
                    return;
                  }
                  showToast(message, 'error');
                } finally {
                  setSaving(false);
                }
              }}
            />
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, marginBottom: 16 },
  backBtn: { width: 42, height: 42, borderRadius: 21, justifyContent: 'center', alignItems: 'center', backgroundColor: Colors.surface, marginRight: 12 },
  headerTitle: { color: Colors.textPrimary, fontFamily: 'Outfit_700Bold', fontSize: 26 },
  summaryCard: { marginHorizontal: 16, marginBottom: 16, backgroundColor: Colors.surface, borderRadius: 18, borderWidth: 1, borderColor: Colors.border, padding: 16 },
  summaryRating: { color: Colors.textPrimary, fontFamily: 'Outfit_700Bold', fontSize: 36 },
  summarySubtitle: { color: Colors.textSecondary, fontFamily: 'Inter_400Regular', fontSize: 13, marginBottom: 14 },
  summaryRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  summaryLabel: { color: Colors.textSecondary, width: 24, fontSize: 12 },
  summaryBar: { flex: 1, height: 6, borderRadius: 3, overflow: 'hidden', backgroundColor: 'rgba(255,255,255,0.05)', marginHorizontal: 10 },
  summaryFill: { height: '100%', backgroundColor: Colors.accent },
  summaryPercent: { color: Colors.textMuted, width: 30, textAlign: 'right', fontSize: 11 },
  reviewCard: { marginHorizontal: 16, marginBottom: 12, backgroundColor: Colors.surface, borderRadius: 18, borderWidth: 1, borderColor: Colors.border, padding: 16 },
  reviewName: { color: Colors.textPrimary, fontFamily: 'Inter_600SemiBold', fontSize: 15, marginBottom: 4 },
  reviewMeta: { color: Colors.textSecondary, fontFamily: 'Inter_400Regular', fontSize: 12, marginBottom: 8 },
  reviewBody: { color: Colors.textSecondary, fontFamily: 'Inter_400Regular', fontSize: 14, lineHeight: 20, marginTop: 10 },
  centerState: { alignItems: 'center', justifyContent: 'center', padding: 24, gap: 12 },
  centerText: { color: Colors.textSecondary, fontFamily: 'Inter_500Medium', fontSize: 14, textAlign: 'center' },
  loadingMore: { color: Colors.textSecondary, fontFamily: 'Inter_500Medium', fontSize: 13, textAlign: 'center', paddingVertical: 16 },
  fab: { position: 'absolute', left: 16, right: 16, backgroundColor: Colors.accent, paddingVertical: 16, borderRadius: 999, alignItems: 'center' },
  fabText: { color: Colors.bg, fontFamily: 'Inter_700Bold', fontSize: 14 },
  modalOverlay: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.45)' },
  modalCard: { backgroundColor: Colors.surface, borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 20 },
  modalTitle: { color: Colors.textPrimary, fontFamily: 'Outfit_700Bold', fontSize: 24, marginBottom: 14 },
  starRow: { flexDirection: 'row', gap: 12, marginBottom: 16 },
  textArea: { minHeight: 120, borderRadius: 16, borderWidth: 1, borderColor: Colors.border, backgroundColor: Colors.surfaceHigh, color: Colors.textPrimary, padding: 14, textAlignVertical: 'top', fontFamily: 'Inter_400Regular' },
  counter: { color: Colors.textMuted, fontFamily: 'Inter_400Regular', fontSize: 12, alignSelf: 'flex-end', marginTop: 8, marginBottom: 16 },
});
