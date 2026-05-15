import React from 'react';
import { View, Text, StyleSheet, Image, Dimensions } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withRepeat, withTiming, withSequence } from 'react-native-reanimated';
import { Colors } from '../constants/colors';
import { CustomerTicket } from '../types/customer';

const { width } = Dimensions.get('window');
const FALLBACK_IMAGE = 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=800&q=80';

interface TicketCardProps {
  ticket: CustomerTicket;
  active?: boolean;
}

export const TicketCard: React.FC<TicketCardProps> = ({ ticket, active = false }) => {
  const glowValue = useSharedValue(0.5);

  React.useEffect(() => {
    if (active) {
      glowValue.value = withRepeat(
        withSequence(
          withTiming(1, { duration: 1500 }),
          withTiming(0.5, { duration: 1500 })
        ),
        -1,
        true
      );
    }
  }, [active]);

  const glowStyle = useAnimatedStyle(() => ({
    borderColor: Colors.accent,
    borderWidth: 2,
    shadowColor: Colors.accent,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: active ? glowValue.value : 0,
    shadowRadius: 10,
    opacity: active ? 1 : 0.8,
  }));

  return (
    <Animated.View style={[styles.container, active && glowStyle]}>
      {/* Top Part */}
      <View style={styles.topSection}>
        <Image source={{ uri: ticket.eventCoverImage || FALLBACK_IMAGE }} style={styles.image} />
        <View style={styles.content}>
          <Text style={styles.title}>{ticket.eventTitle}</Text>
          <Text style={styles.details}>{ticket.eventDate} • {ticket.eventTime}</Text>
          <Text style={styles.venue}>{ticket.eventVenue}</Text>
        </View>
      </View>

      {/* Torn Edge Divider */}
      <View style={styles.dividerContainer}>
        <View style={styles.cutoutLeft} />
        <View style={styles.dashedLine} />
        <View style={styles.cutoutRight} />
      </View>

      {/* Bottom Part */}
      <View style={styles.bottomSection}>
        <View style={styles.qrPlaceholder}>
          {/* Simple QR Mock */}
          <View style={styles.qrGrid}>
            {[...Array(9)].map((_, i) => (
              <View key={i} style={[styles.qrDot, { backgroundColor: i % 2 === 0 ? 'white' : 'transparent' }]} />
            ))}
          </View>
        </View>
        
        <View style={styles.info}>
          <View style={styles.infoRow}>
            <View>
              <Text style={styles.infoLabel}>TYPE</Text>
              <Text style={styles.infoValue}>{ticket.type}</Text>
            </View>
            <View style={{ alignItems: 'flex-end' }}>
              <Text style={styles.infoLabel}>SEAT</Text>
              <Text style={styles.infoValue}>x{ticket.quantity}</Text>
            </View>
          </View>
          <Text style={styles.qrCode}>{ticket.qrCode}</Text>
        </View>
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.surface,
    borderRadius: 20,
    overflow: 'hidden',
    marginBottom: 20,
  },
  topSection: {
    flexDirection: 'row',
    padding: 16,
  },
  image: {
    width: 70,
    height: 70,
    borderRadius: 12,
  },
  content: {
    flex: 1,
    marginLeft: 16,
    justifyContent: 'center',
  },
  title: {
    color: 'white',
    fontSize: 16,
    fontFamily: 'Outfit_700Bold',
    marginBottom: 4,
  },
  details: {
    color: Colors.accent,
    fontSize: 12,
    fontFamily: 'Inter_600SemiBold',
    marginBottom: 2,
  },
  venue: {
    color: Colors.textSecondary,
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
  },
  dividerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 30,
  },
  cutoutLeft: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: Colors.bg,
    marginLeft: -15,
  },
  cutoutRight: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: Colors.bg,
    marginRight: -15,
  },
  dashedLine: {
    flex: 1,
    height: 1,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    borderStyle: 'dashed',
    marginHorizontal: 10,
  },
  bottomSection: {
    flexDirection: 'row',
    padding: 16,
    backgroundColor: 'rgba(255,255,255,0.02)',
    alignItems: 'center',
  },
  qrPlaceholder: {
    width: 60,
    height: 60,
    backgroundColor: 'white',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 10,
  },
  qrGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    width: 40,
    height: 40,
  },
  qrDot: {
    width: '33.33%',
    height: '33.33%',
    backgroundColor: 'black',
  },
  info: {
    flex: 1,
    marginLeft: 20,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  infoLabel: {
    color: Colors.textMuted,
    fontSize: 9,
    fontFamily: 'Inter_700Bold',
  },
  infoValue: {
    color: 'white',
    fontSize: 13,
    fontFamily: 'Inter_600SemiBold',
  },
  qrCode: {
    color: Colors.textSecondary,
    fontSize: 10,
    fontFamily: 'Inter_400Regular',
    textAlign: 'center',
    letterSpacing: 2,
    marginTop: 4,
  },
});
