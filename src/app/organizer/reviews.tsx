import React, { useCallback, useMemo, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Modal, TextInput, ActivityIndicator, Alert } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useFocusEffect } from '@react-navigation/native';

import { Colors } from '../../constants/colors';
import { ReviewCard } from '../../components/organizer/ReviewCard';
import { getOrganizerReviews, organizerMappers, replyToOrganizerReview } from '../../services/organizerApi';

import { useResponsive } from '../../hooks/useResponsive';
import { useOrganizerStackScrollPadding } from '../../hooks/useOrganizerTabBarInsets';
import { ResponsiveContainer } from '../../components/ResponsiveContainer';

export default function ReviewsScreen() {
  const insets = useSafeAreaInsets();
  const scrollPaddingBottom = useOrganizerStackScrollPadding(32);
  const router = useRouter();
  const { isLarge } = useResponsive();
  const [activeFilter, setActiveFilter] = useState<'All' | '5★' | '4★' | '3★' | 'Unread'>('All');
  const [reviews, setReviews] = useState<ReturnType<typeof organizerMappers.mapReview>[]>([]);
  const [replyText, setReplyText] = useState('');
  const [selectedReviewId, setSelectedReviewId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadReviews = useCallback(async () => {
    try {
      setError(null);
      const data = await getOrganizerReviews();
      setReviews(data.map(organizerMappers.mapReview));
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'Unable to load reviews.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      setIsLoading(true);
      void loadReviews();
    }, [loadReviews]),
  );

  const filteredReviews = useMemo(() => {
    if (activeFilter === 'All') return reviews;
    if (activeFilter === 'Unread') return reviews.filter((review) => !review.organizerReply);
    const rating = Number(activeFilter.replace('★', ''));
    return reviews.filter((review) => review.rating === rating);
  }, [activeFilter, reviews]);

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

  const handleReply = async () => {
    if (!selectedReviewId || !replyText.trim()) {
      Alert.alert('Reply required', 'Write a short reply before saving.');
      return;
    }

    try {
      setIsSaving(true);
      await replyToOrganizerReview(selectedReviewId, replyText.trim());
      setReviews((current) =>
        current.map((review) =>
          review.id === selectedReviewId ? { ...review, organizerReply: replyText.trim() } : review,
        ),
      );
      setReplyText('');
      setSelectedReviewId(null);
    } catch (replyError) {
      Alert.alert('Unable to save reply', replyError instanceof Error ? replyError.message : 'Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <ResponsiveContainer>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Feather name="arrow-left" size={24} color="white" />
          </TouchableOpacity>
          <Text style={styles.title}>Reviews & Reputation</Text>
        </View>
      </ResponsiveContainer>

      <ScrollView 
        showsVerticalScrollIndicator={false} 
        contentContainerStyle={{ paddingBottom: scrollPaddingBottom }}
      >
        <ResponsiveContainer>
          <View style={isLarge ? styles.desktopRow : {}}>
            <View style={isLarge ? { flex: 1 } : {}}>
              {/* Reputation Summary */}
              <View style={styles.section}>
                <View style={styles.repCard}>
                  <View style={styles.repHeader}>
                    <View style={styles.starCircle}>
                      <Feather name="star" size={32} color={Colors.accent} />
                    </View>
                    <View>
                      <Text style={styles.ratingVal}>{averageRating.toFixed(1)} out of 5</Text>
                      <Text style={styles.reviewCount}>Based on {reviews.length} reviews</Text>
                    </View>
                  </View>
                  
                  <View style={styles.barsContainer}>
                    {ratingSummary.map(item => (
                      <View key={item.stars} style={styles.barRow}>
                        <Text style={styles.barLabel}>{item.stars}★</Text>
                        <View style={styles.barBg}>
                          <View style={[styles.barFill, { width: `${item.percent}%` }]} />
                        </View>
                        <Text style={styles.barPercent}>{item.percent}%</Text>
                      </View>
                    ))}
                  </View>
                </View>
              </View>
            </View>

            <View style={isLarge ? { flex: 1.5, marginLeft: 24 } : {}}>
              {/* Filter Pills */}
              <View style={styles.filtersContainer}>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filtersScroll}>
                  {['All', '5★', '4★', '3★', 'Unread'].map(f => (
                    <TouchableOpacity key={f} style={[styles.filterPill, f === activeFilter && styles.activePill]} onPress={() => setActiveFilter(f as typeof activeFilter)}>
                      <Text style={[styles.filterText, f === activeFilter && styles.activeFilterText]}>{f}</Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>

              {/* Reviews List */}
              <View style={styles.section}>
                {isLoading ? (
                  <View style={styles.stateWrapper}>
                    <ActivityIndicator color={Colors.accent} />
                    <Text style={styles.stateText}>Loading reviews...</Text>
                  </View>
                ) : error ? (
                  <View style={styles.stateWrapper}>
                    <Text style={styles.stateText}>{error}</Text>
                  </View>
                ) : (
                  filteredReviews.map(review => (
                    <ReviewCard
                      key={review.id}
                      review={review}
                      onReply={(id) => {
                        setSelectedReviewId(id);
                        setReplyText(review.organizerReply || '');
                      }}
                    />
                  ))
                )}
              </View>
            </View>
          </View>
        </ResponsiveContainer>
      </ScrollView>

      <Modal visible={Boolean(selectedReviewId)} transparent animationType="slide" onRequestClose={() => setSelectedReviewId(null)}>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalCard, { paddingBottom: insets.bottom + 20 }]}>
            <Text style={styles.modalTitle}>Reply to review</Text>
            <TextInput
              style={styles.replyInput}
              value={replyText}
              onChangeText={setReplyText}
              placeholder="Write a thoughtful reply..."
              placeholderTextColor={Colors.textMuted}
              multiline
            />
            <View style={styles.modalActions}>
              <TouchableOpacity style={[styles.modalBtn, styles.cancelBtn]} onPress={() => setSelectedReviewId(null)}>
                <Text style={styles.cancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.modalBtn, styles.saveBtn]} onPress={() => void handleReply()}>
                <Text style={styles.saveText}>{isSaving ? 'Saving...' : 'Save reply'}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}


const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.bg,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    gap: 16,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    color: 'white',
    fontSize: 20,
    fontFamily: 'Outfit_700Bold',
  },
  section: {
    marginBottom: 24,
  },
  repCard: {
    backgroundColor: Colors.surface,
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  repHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    marginBottom: 24,
  },
  starCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: 'rgba(230, 81, 0, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  ratingVal: {
    color: 'white',
    fontSize: 24,
    fontFamily: 'Outfit_700Bold',
  },
  reviewCount: {
    color: Colors.textSecondary,
    fontSize: 14,
    marginTop: 2,
  },
  barsContainer: {
    gap: 8,
  },
  barRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  barLabel: {
    color: Colors.textSecondary,
    fontSize: 12,
    width: 24,
  },
  barBg: {
    flex: 1,
    height: 6,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 3,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    backgroundColor: Colors.accent,
    borderRadius: 3,
  },
  barPercent: {
    color: Colors.textMuted,
    fontSize: 11,
    width: 30,
    textAlign: 'right',
  },
  filtersContainer: {
    marginBottom: 20,
  },
  filtersScroll: {
    gap: 8,
  },
  filterPill: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 100,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  activePill: {
    backgroundColor: Colors.accent,
    borderColor: Colors.accent,
  },
  filterText: {
    color: Colors.textSecondary,
    fontSize: 13,
  },
  activeFilterText: {
    color: 'white',
    fontFamily: 'Inter_600SemiBold',
  },
  desktopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  stateWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
  },
  stateText: {
    color: Colors.textSecondary,
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
    marginTop: 12,
    textAlign: 'center',
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.7)',
  },
  modalCard: {
    backgroundColor: Colors.surfaceHigh,
    padding: 20,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
  },
  modalTitle: {
    color: 'white',
    fontSize: 20,
    fontFamily: 'Outfit_700Bold',
    marginBottom: 16,
  },
  replyInput: {
    minHeight: 120,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
    color: 'white',
    padding: 14,
    textAlignVertical: 'top',
  },
  modalActions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 16,
  },
  modalBtn: {
    flex: 1,
    height: 48,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cancelBtn: {
    borderWidth: 1,
    borderColor: Colors.border,
  },
  saveBtn: {
    backgroundColor: Colors.accent,
  },
  cancelText: {
    color: Colors.textSecondary,
    fontSize: 15,
    fontFamily: 'Inter_600SemiBold',
  },
  saveText: {
    color: 'white',
    fontSize: 15,
    fontFamily: 'Inter_700Bold',
  },
});
