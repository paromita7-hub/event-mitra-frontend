import React, { useCallback, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, FlatList, ActivityIndicator } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { useFocusEffect } from '@react-navigation/native';

import { Colors } from '../../constants/colors';
import { EmptyState } from '../../components/EmptyState';
import { TicketCard } from '../../components/TicketCard';
import { getMyTickets } from '../../services/customerApi';
import type { CustomerTicket } from '../../types/customer';

export default function TicketsScreen() {
  const insets = useSafeAreaInsets();
  const [activeTab, setActiveTab] = useState('Active');
  const [tickets, setTickets] = useState<CustomerTicket[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadTickets = useCallback(async () => {
    try {
      setError(null);
      const data = await getMyTickets();
      setTickets(data);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'Unable to load tickets.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      setIsLoading(true);
      void loadTickets();
    }, [loadTickets]),
  );

  const filteredTickets = tickets.filter((ticket) =>
    activeTab === 'Active' ? ticket.status === 'active' : ticket.status !== 'active',
  );

  return (
    <View style={[styles.container, { paddingTop: insets.top + 20 }]}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>My Tickets</Text>
      </View>

      {/* Tabs */}
      <View style={styles.tabs}>
        {['Active', 'Used'].map((tab) => {
          const isActive = activeTab === tab;
          return (
            <TouchableOpacity 
              key={tab} 
              style={[styles.tab, isActive && styles.activeTab]}
              onPress={() => setActiveTab(tab)}
            >
              <Text style={[styles.tabText, isActive && styles.activeTabText]}>{tab}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <View style={styles.content}>
        {isLoading ? (
          <View style={styles.stateWrapper}>
            <ActivityIndicator color={Colors.accent} />
            <Text style={styles.stateText}>Loading tickets...</Text>
          </View>
        ) : error ? (
          <View style={styles.stateWrapper}>
            <Text style={styles.stateText}>{error}</Text>
          </View>
        ) : filteredTickets.length > 0 ? (
          <FlatList
            data={filteredTickets}
            renderItem={({ item, index }) => (
              <TicketCard ticket={item} active={index === 0} />
            )}
            contentContainerStyle={styles.list}
            showsVerticalScrollIndicator={false}
          />
        ) : (
          <EmptyState 
            type="tickets"
            title={activeTab === 'Active' ? "No active tickets" : "No past tickets"}
            message={
              activeTab === 'Active' 
                ? "Your upcoming concert and event tickets will appear here." 
                : "You haven't attended any ticketed events yet."
            }
            buttonLabel={activeTab === 'Active' ? "Explore Events" : undefined}
            onPress={activeTab === 'Active' ? () => router.push('/') : undefined}
          />
        )}
      </View>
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
  content: {
    flex: 1,
  },
  list: {
    padding: 20,
  },
  stateWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 40,
    gap: 10,
  },
  stateText: {
    color: Colors.textSecondary,
    fontSize: 13,
    fontFamily: 'Inter_500Medium',
  },
});
