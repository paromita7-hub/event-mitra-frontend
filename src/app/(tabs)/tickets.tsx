import React, { useCallback, useMemo, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, RefreshControl, FlatList } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { useFocusEffect } from '@react-navigation/native';
import { Colors } from '../../constants/colors';
import { EmptyState } from '../../components/EmptyState';
import { TicketCard } from '../../components/TicketCard';
import { AuthButton } from '../../components/auth/AuthButton';
import { ListSkeleton } from '../../components/SkeletonLoader';
import { ticketService } from '../../services/ticketService';
import type { CustomerTicket } from '../../types/customer';

type TicketTab = 'Active' | 'Used';

export default function TicketsScreen() {
  const insets = useSafeAreaInsets();
  const [activeTab, setActiveTab] = useState<TicketTab>('Active');
  const [tickets, setTickets] = useState<CustomerTicket[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadTickets = useCallback(async () => {
    try {
      setError(null);
      const data = await ticketService.getMyTickets();
      setTickets(data.tickets);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'Unable to load tickets.');
    } finally {
      setIsLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      setIsLoading(true);
      void loadTickets();
    }, [loadTickets]),
  );

  const filteredTickets = useMemo(
    () => tickets.filter((ticket) => (activeTab === 'Active' ? ticket.status === 'active' : ticket.status !== 'active')),
    [activeTab, tickets],
  );

  return (
    <View style={[styles.container, { paddingTop: insets.top + 20 }]}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>My Tickets</Text>
      </View>

      <View style={styles.tabs}>
        {(['Active', 'Used'] as TicketTab[]).map((tab) => {
          const isActive = activeTab === tab;
          return (
            <TouchableOpacity key={tab} style={[styles.tab, isActive && styles.activeTab]} onPress={() => setActiveTab(tab)}>
              <Text style={[styles.tabText, isActive && styles.activeTabText]}>{tab}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {isLoading ? <ListSkeleton count={4} cardHeight={170} /> : null}

      {!isLoading && error ? (
        <View style={styles.stateWrapper}>
          <Text style={styles.stateText}>{error}</Text>
          <AuthButton label="Try Again" onPress={() => void loadTickets()} variant="secondary" />
        </View>
      ) : null}

      {!isLoading && !error && filteredTickets.length > 0 ? (
        <FlatList
          data={filteredTickets}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => {
                setRefreshing(true);
                void loadTickets();
              }}
              tintColor={Colors.accent}
              colors={[Colors.accent]}
            />
          }
          renderItem={({ item, index }) => (
            <TouchableOpacity onPress={() => router.push(`/ticket/${item.id}` as any)}>
              <TicketCard ticket={item} active={activeTab === 'Active' && index === 0} />
            </TouchableOpacity>
          )}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
        />
      ) : null}

      {!isLoading && !error && filteredTickets.length === 0 ? (
        <EmptyState
          type="tickets"
          title={activeTab === 'Active' ? 'No active tickets' : 'Your event memories live here'}
          message={
            activeTab === 'Active'
              ? 'Your upcoming tickets will appear here.'
              : 'Past tickets appear here after events.'
          }
          buttonLabel={activeTab === 'Active' ? 'Explore Events' : undefined}
          onPress={activeTab === 'Active' ? () => router.push('/search?type=events' as any) : undefined}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.bg,
  },
  header: {
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  headerTitle: {
    color: 'white',
    fontSize: 28,
    fontFamily: 'Outfit_700Bold',
  },
  tabs: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.05)',
  },
  tab: {
    paddingVertical: 12,
    marginRight: 24,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  activeTab: {
    borderBottomColor: Colors.accent,
  },
  tabText: {
    color: Colors.textSecondary,
    fontSize: 16,
    fontFamily: 'Inter_600SemiBold',
  },
  activeTabText: {
    color: 'white',
  },
  list: {
    padding: 16,
    paddingBottom: 32,
  },
  stateWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 40,
    gap: 12,
  },
  stateText: {
    color: Colors.textSecondary,
    fontSize: 13,
    fontFamily: 'Inter_500Medium',
    textAlign: 'center',
    paddingHorizontal: 24,
  },
});
