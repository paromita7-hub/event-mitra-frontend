import React, { useCallback, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Image, TouchableOpacity, Dimensions, ActivityIndicator, Alert } from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { Feather, Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';

import { Colors } from '../../constants/colors';
import { Badge } from '../../components/Badge';
import { getEventById, purchaseTicket } from '../../services/customerApi';
import type { CustomerEvent } from '../../types/customer';

const { width } = Dimensions.get('window');

const TicketStepper = ({ name, price, count, onAdd, onRemove }: any) => (
  <View style={styles.stepperRow}>
    <View>
      <Text style={styles.ticketTypeName}>{name}</Text>
      <Text style={styles.ticketPrice}>₹{price.toLocaleString('en-IN')}</Text>
    </View>
    <View style={styles.stepperControls}>
      <TouchableOpacity 
        style={[styles.stepBtn, count === 0 && styles.stepBtnDisabled]} 
        onPress={onRemove}
        disabled={count === 0}
      >
        <Feather name="minus" size={18} color={count === 0 ? Colors.textMuted : Colors.accent} />
      </TouchableOpacity>
      <Text style={styles.stepCount}>{count}</Text>
      <TouchableOpacity style={styles.stepBtn} onPress={onAdd}>
        <Feather name="plus" size={18} color={Colors.accent} />
      </TouchableOpacity>
    </View>
  </View>
);

export default function EventDetailScreen() {
  const { id } = useLocalSearchParams();
  const insets = useSafeAreaInsets();
  const [event, setEvent] = useState<CustomerEvent | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isPurchasing, setIsPurchasing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const [ticketCounts, setTicketCounts] = useState<{ [key: string]: number }>({});

  const loadEvent = useCallback(async () => {
    if (!id || typeof id !== 'string') return;
    try {
      setError(null);
      const data = await getEventById(id);
      setEvent(data.event);
      setTicketCounts({});
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'Unable to load event.');
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useFocusEffect(
    useCallback(() => {
      setIsLoading(true);
      void loadEvent();
    }, [loadEvent]),
  );
  
  const handleAdd = (name: string) => {
    setTicketCounts(prev => ({ ...prev, [name]: (prev[name] || 0) + 1 }));
  };
  
  const handleRemove = (name: string) => {
    setTicketCounts(prev => ({ ...prev, [name]: Math.max(0, (prev[name] || 0) - 1) }));
  };

  const totalPrice = event
    ? event.ticketTypes.reduce((acc, t) => acc + (t.price * (ticketCounts[t.name] || 0)), 0)
    : 0;
  const totalCount = Object.values(ticketCounts).reduce((acc, c) => acc + c, 0);

  const handlePurchase = async () => {
    if (!event) return;
    const selections = event.ticketTypes
      .map((ticket, index) => ({ index, quantity: ticketCounts[ticket.name] || 0 }))
      .filter((ticket) => ticket.quantity > 0);

    if (selections.length === 0) return;

    try {
      setIsPurchasing(true);
      await Promise.all(
        selections.map((ticket) =>
          purchaseTicket({
            eventId: event.id,
            ticketTypeIndex: ticket.index,
            quantity: ticket.quantity,
          }),
        ),
      );
      Alert.alert('Tickets confirmed', 'Your tickets have been booked successfully.');
      setTicketCounts({});
      void loadEvent();
    } catch (purchaseError) {
      Alert.alert('Unable to purchase tickets', purchaseError instanceof Error ? purchaseError.message : 'Please try again.');
    } finally {
      setIsPurchasing(false);
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 120 }}>
        {/* Top Header Image */}
        <View style={styles.imageHeader}>
          <Image source={{ uri: event?.coverImage || 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=800&q=80' }} style={styles.headerImage} />
          <LinearGradient
            colors={['rgba(0,0,0,0.5)', 'transparent', Colors.bg]}
            style={StyleSheet.absoluteFill}
          />
          
          <View style={[styles.navHeader, { paddingTop: insets.top + 10 }]}>
            <TouchableOpacity style={styles.navBtn} onPress={() => router.back()}>
              <BlurView intensity={20} tint="dark" style={styles.blurBtn}>
                <Feather name="chevron-left" size={24} color="white" />
              </BlurView>
            </TouchableOpacity>
            <View style={styles.navHeaderRight}>
              <TouchableOpacity style={styles.navBtn}>
                <BlurView intensity={20} tint="dark" style={styles.blurBtn}>
                  <Feather name="share-2" size={20} color="white" />
                </BlurView>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.navBtn, { marginLeft: 10 }]}>
                <BlurView intensity={20} tint="dark" style={styles.blurBtn}>
                  <Feather name="heart" size={20} color="white" />
                </BlurView>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        <View style={styles.content}>
          {isLoading ? (
            <View style={styles.stateWrapper}>
              <ActivityIndicator color={Colors.accent} />
              <Text style={styles.stateText}>Loading event...</Text>
            </View>
          ) : error || !event ? (
            <View style={styles.stateWrapper}>
              <Text style={styles.stateText}>{error || 'Event not found.'}</Text>
            </View>
          ) : (
            <>
              <View style={styles.categoryRow}>
                <Badge label={`🎵 ${event.category}`} type="accent" />
              </View>
              
              <Text style={styles.title}>{event.title}</Text>
              
              <View style={styles.infoBox}>
                <View style={styles.infoItem}>
                  <View style={styles.infoIcon}>
                    <Feather name="calendar" size={18} color={Colors.accent} />
                  </View>
                  <View>
                    <Text style={styles.infoLabel}>Date & Time</Text>
                    <Text style={styles.infoValue}>{event.date} • {event.time}</Text>
                  </View>
                </View>
                
                <View style={styles.infoItem}>
                  <View style={styles.infoIcon}>
                    <Ionicons name="location-outline" size={18} color={Colors.accent} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.infoLabel}>Venue</Text>
                    <Text style={styles.infoValue}>{event.venue}, {event.city}</Text>
                  </View>
                </View>
              </View>

              <Text style={styles.sectionTitle}>About this Event</Text>
              <Text style={styles.descText}>{event.description}</Text>

              {/* Ticket Selection */}
              <View style={styles.ticketSection}>
                <Text style={styles.sectionTitle}>Select Tickets</Text>
                <View style={styles.ticketCard}>
                  {event.ticketTypes.map((t, i) => (
                    <React.Fragment key={t.name}>
                      <TicketStepper 
                        name={t.name}
                        price={t.price}
                        count={ticketCounts[t.name] || 0}
                        onAdd={() => handleAdd(t.name)}
                        onRemove={() => handleRemove(t.name)}
                      />
                      {i < event.ticketTypes.length - 1 && <View style={styles.itemDivider} />}
                    </React.Fragment>
                  ))}
                </View>
              </View>
            </>
          )}
        </View>
      </ScrollView>

      {/* Sticky Bottom Bar */}
      <BlurView intensity={80} tint="dark" style={[styles.stickyBottom, { paddingBottom: Math.max(insets.bottom, 16) }]}>
        <View style={styles.bottomInfo}>
          <Text style={styles.totalLabel}>{totalCount} Tickets</Text>
          <Text style={styles.totalValue}>₹{totalPrice.toLocaleString('en-IN')}</Text>
        </View>
        <TouchableOpacity 
          style={[styles.buyBtn, totalCount === 0 && { opacity: 0.5 }]} 
          disabled={totalCount === 0 || isPurchasing}
          onPress={() => void handlePurchase()}
        >
          <Text style={styles.buyText}>{isPurchasing ? 'Processing...' : 'Buy Tickets'}</Text>
        </TouchableOpacity>
      </BlurView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.bg,
  },
  imageHeader: {
    height: 300,
  },
  headerImage: {
    ...StyleSheet.absoluteFillObject,
  },
  navHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
  },
  navBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    overflow: 'hidden',
  },
  navHeaderRight: {
    flexDirection: 'row',
  },
  blurBtn: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    padding: 16,
    marginTop: -40,
  },
  categoryRow: {
    marginBottom: 12,
  },
  title: {
    color: 'white',
    fontSize: 28,
    fontFamily: 'Outfit_700Bold',
    marginBottom: 20,
  },
  infoBox: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: 24,
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  infoIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: 'rgba(201, 168, 76, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  infoLabel: {
    color: Colors.textSecondary,
    fontSize: 11,
    fontFamily: 'Inter_400Regular',
  },
  infoValue: {
    color: 'white',
    fontSize: 14,
    fontFamily: 'Inter_600SemiBold',
  },
  stateWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
    gap: 12,
  },
  stateText: {
    color: Colors.textSecondary,
    fontSize: 13,
    fontFamily: 'Inter_500Medium',
    textAlign: 'center',
  },
  sectionTitle: {
    color: 'white',
    fontSize: 20,
    fontFamily: 'Outfit_700Bold',
    marginBottom: 12,
  },
  descText: {
    color: Colors.textSecondary,
    fontSize: 15,
    fontFamily: 'Inter_400Regular',
    lineHeight: 22,
    marginBottom: 24,
  },
  ticketSection: {
    marginTop: 8,
  },
  ticketCard: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  stepperRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
  },
  ticketTypeName: {
    color: 'white',
    fontSize: 16,
    fontFamily: 'Inter_600SemiBold',
  },
  ticketPrice: {
    color: Colors.accent,
    fontSize: 14,
    fontFamily: 'Outfit_700Bold',
    marginTop: 2,
  },
  stepperControls: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  stepBtn: {
    width: 32,
    height: 32,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.accent,
    justifyContent: 'center',
    alignItems: 'center',
  },
  stepBtnDisabled: {
    borderColor: Colors.textMuted,
  },
  stepCount: {
    color: 'white',
    fontSize: 16,
    fontFamily: 'Outfit_700Bold',
    paddingHorizontal: 16,
  },
  itemDivider: {
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.05)',
  },
  stickyBottom: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.1)',
  },
  bottomInfo: {
    flex: 1,
  },
  totalLabel: {
    color: Colors.textSecondary,
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
  },
  totalValue: {
    color: 'white',
    fontSize: 22,
    fontFamily: 'Outfit_700Bold',
  },
  buyBtn: {
    backgroundColor: Colors.accent,
    height: 52,
    paddingHorizontal: 32,
    borderRadius: 100,
    justifyContent: 'center',
    alignItems: 'center',
  },
  buyText: {
    color: Colors.bg,
    fontSize: 16,
    fontFamily: 'Inter_700Bold',
  },
});
