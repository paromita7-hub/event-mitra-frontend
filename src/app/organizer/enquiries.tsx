import React, { useCallback, useMemo, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, ActivityIndicator, Alert } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useFocusEffect } from '@react-navigation/native';
import Animated, { SlideInDown } from 'react-native-reanimated';

import { Colors } from '../../constants/colors';
import { EnquiryCard } from '../../components/organizer/EnquiryCard';
import { closeOrganizerEnquiry, getOrganizerEnquiries, organizerMappers, replyToOrganizerEnquiry } from '../../services/organizerApi';
import { useResponsive } from '../../hooks/useResponsive';
import { useOrganizerStackScrollPadding } from '../../hooks/useOrganizerTabBarInsets';
import { ResponsiveContainer } from '../../components/ResponsiveContainer';

export default function EnquiriesScreen() {
  const insets = useSafeAreaInsets();
  const scrollPaddingBottom = useOrganizerStackScrollPadding(32);
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'New' | 'Replied' | 'Closed'>('New');
  const [showReplySheet, setShowReplySheet] = useState(false);
  const [selectedEnquiryId, setSelectedEnquiryId] = useState<string | null>(null);
  const [replyMessage, setReplyMessage] = useState('');
  const { isLarge } = useResponsive();
  const [enquiries, setEnquiries] = useState<ReturnType<typeof organizerMappers.mapEnquiry>[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadEnquiries = useCallback(async () => {
    try {
      setError(null);
      const data = await getOrganizerEnquiries();
      setEnquiries(data.map(organizerMappers.mapEnquiry));
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'Unable to load enquiries.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      setIsLoading(true);
      void loadEnquiries();
    }, [loadEnquiries]),
  );

  const filteredEnquiries = useMemo(
    () => enquiries.filter((enquiry) => enquiry.status === activeTab),
    [activeTab, enquiries],
  );

  const openReply = (id: string, template = '') => {
    setSelectedEnquiryId(id);
    setReplyMessage(template);
    setShowReplySheet(true);
  };

  const sendReply = async () => {
    if (!selectedEnquiryId || !replyMessage.trim()) {
      Alert.alert('Reply required', 'Write a short reply before sending.');
      return;
    }

    try {
      setIsSaving(true);
      await replyToOrganizerEnquiry(selectedEnquiryId, replyMessage.trim());
      setEnquiries((current) =>
        current.map((enquiry) =>
          enquiry.id === selectedEnquiryId ? { ...enquiry, status: 'Replied' } : enquiry,
        ),
      );
      setShowReplySheet(false);
      setReplyMessage('');
    } catch (replyError) {
      Alert.alert('Unable to send reply', replyError instanceof Error ? replyError.message : 'Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleClose = async (id: string) => {
    try {
      await closeOrganizerEnquiry(id);
      setEnquiries((current) =>
        current.map((enquiry) =>
          enquiry.id === id ? { ...enquiry, status: 'Closed' } : enquiry,
        ),
      );
    } catch (closeError) {
      Alert.alert('Unable to close enquiry', closeError instanceof Error ? closeError.message : 'Please try again.');
    }
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <ResponsiveContainer>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Feather name="arrow-left" size={24} color="white" />
          </TouchableOpacity>
          <Text style={styles.title}>Enquiries</Text>
        </View>

        <View style={styles.tabContainer}>
          {(['New', 'Replied', 'Closed'] as const).map((tab) => {
            const count = enquiries.filter((enquiry) => enquiry.status === tab).length;
            const isActive = activeTab === tab;
            return (
              <TouchableOpacity
                key={tab}
                style={[styles.tab, isActive && styles.activeTab]}
                onPress={() => setActiveTab(tab)}
              >
                <Text style={[styles.tabText, isActive && styles.activeTabText]}>
                  {tab} ({count})
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </ResponsiveContainer>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={[styles.content, { paddingBottom: scrollPaddingBottom }]}>
        <ResponsiveContainer>
          {isLoading ? (
            <View style={styles.loadingState}>
              <ActivityIndicator color={Colors.accent} />
              <Text style={styles.loadingText}>Loading enquiries...</Text>
            </View>
          ) : error ? (
            <View style={styles.loadingState}>
              <Text style={styles.loadingText}>{error}</Text>
            </View>
          ) : (
            <View style={isLarge ? styles.gridContainer : {}}>
              {filteredEnquiries.map((enquiry) => (
                <View key={enquiry.id} style={isLarge ? styles.gridItem : {}}>
                  <EnquiryCard
                    enquiry={enquiry}
                    onReply={() => openReply(enquiry.id)}
                    onConvert={() =>
                      openReply(
                        enquiry.id,
                        'We can move ahead with this enquiry. Reply here and we will help you finalize the booking details.',
                      )
                    }
                    onClose={() => void handleClose(enquiry.id)}
                  />
                </View>
              ))}
            </View>
          )}
        </ResponsiveContainer>
      </ScrollView>

      {showReplySheet && (
        <View style={styles.sheetOverlay}>
          <Animated.View
            entering={SlideInDown}
            style={[
              styles.replySheet,
              { paddingBottom: insets.bottom + 20 },
              isLarge && styles.replySheetLarge,
            ]}
          >
            <View style={styles.sheetHeader}>
              <Text style={styles.sheetTitle}>Reply to enquiry</Text>
              <TouchableOpacity onPress={() => setShowReplySheet(false)}>
                <Feather name="x" size={24} color="white" />
              </TouchableOpacity>
            </View>

            <TextInput
              style={styles.replyInput}
              placeholder="Write your reply..."
              placeholderTextColor={Colors.textMuted}
              multiline
              numberOfLines={5}
              value={replyMessage}
              onChangeText={setReplyMessage}
            />

            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.templateScroll}>
              {[
                'Thank you for enquiring!',
                'Available on your date!',
                'Please share more details',
                "Let's schedule a call",
              ].map((template) => (
                <TouchableOpacity key={template} style={styles.templatePill} onPress={() => setReplyMessage(template)}>
                  <Text style={styles.templateText}>{template}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <TouchableOpacity style={styles.sendBtn} onPress={() => void sendReply()}>
              <Text style={styles.sendBtnText}>{isSaving ? 'Sending...' : 'Send Reply'}</Text>
            </TouchableOpacity>
          </Animated.View>
        </View>
      )}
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
  tabContainer: {
    flexDirection: 'row',
    gap: 24,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    marginBottom: 20,
  },
  tab: {
    paddingVertical: 12,
  },
  activeTab: {
    borderBottomWidth: 2,
    borderBottomColor: Colors.accent,
  },
  tabText: {
    color: Colors.textSecondary,
    fontSize: 15,
    fontFamily: 'Inter_500Medium',
  },
  activeTabText: {
    color: 'white',
    fontFamily: 'Inter_700Bold',
  },
  content: {
    paddingVertical: 0,
  },
  loadingState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  loadingText: {
    color: Colors.textSecondary,
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
    textAlign: 'center',
    marginTop: 12,
  },
  replySheet: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: Colors.surfaceHigh,
    padding: 20,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderWidth: 1,
    borderColor: Colors.border,
    zIndex: 100,
  },
  sheetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  sheetTitle: {
    color: 'white',
    fontSize: 18,
    fontFamily: 'Outfit_600SemiBold',
  },
  replyInput: {
    backgroundColor: Colors.surface,
    padding: 16,
    borderRadius: 16,
    color: 'white',
    textAlignVertical: 'top',
    marginBottom: 16,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  templateScroll: {
    gap: 10,
    marginBottom: 24,
  },
  templatePill: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 100,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  templateText: {
    color: Colors.textSecondary,
    fontSize: 13,
  },
  sendBtn: {
    backgroundColor: Colors.accent,
    height: 56,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendBtnText: {
    color: 'white',
    fontSize: 16,
    fontFamily: 'Inter_600SemiBold',
  },
  gridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
  },
  gridItem: {
    width: '48%',
    minWidth: 300,
  },
  sheetOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
    alignItems: 'center',
    zIndex: 100,
  },
  replySheetLarge: {
    maxWidth: 600,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    marginBottom: 40,
  },
});
