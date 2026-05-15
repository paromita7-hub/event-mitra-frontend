import React, { useCallback, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';

import { Colors } from '../../constants/colors';
import { userService } from '../../services/userService';
import type { Promo } from '../../types/customer';
import { formatDate } from '../../utils/format';
import { AuthButton } from '../../components/auth/AuthButton';
import { ListSkeleton } from '../../components/SkeletonLoader';

export default function PromosScreen() {
  const insets = useSafeAreaInsets();
  const [promos, setPromos] = useState<Promo[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadPromos = useCallback(async () => {
    try {
      setError(null);
      const data = await userService.getPromos();
      setPromos(data);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'Unable to load promos.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      setIsLoading(true);
      void loadPromos();
    }, [loadPromos]),
  );

  const activePromos = promos.filter((promo) => !promo.used && new Date(promo.expiresAt) > new Date());
  const expiredPromos = promos.filter((promo) => promo.used || new Date(promo.expiresAt) <= new Date());

  return (
    <ScrollView style={[styles.container, { paddingTop: insets.top + 10 }]} contentContainerStyle={{ paddingBottom: 40 }}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Feather name="chevron-left" size={24} color="white" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Your Promos</Text>
      </View>

      {isLoading ? <ListSkeleton count={4} cardHeight={100} /> : null}

      {!isLoading && error ? (
        <View style={styles.centerState}>
          <Text style={styles.centerText}>{error}</Text>
          <AuthButton label="Try Again" onPress={() => void loadPromos()} variant="secondary" />
        </View>
      ) : null}

      {!isLoading && !error && promos.length === 0 ? (
        <View style={styles.centerState}>
          <Text style={styles.centerTitle}>No promos yet</Text>
          <Text style={styles.centerText}>Check back soon for new offers.</Text>
        </View>
      ) : null}

      {!isLoading && !error && promos.length > 0 ? (
        <View style={{ paddingHorizontal: 16 }}>
          <Text style={styles.sectionTitle}>Active Promos</Text>
          {activePromos.map((promo) => (
            <View key={`${promo.code}-active`} style={styles.card}>
              <Text style={styles.code}>{promo.code}</Text>
              <Text style={styles.amount}>{promo.discount}% off</Text>
              <Text style={styles.meta}>Valid till {formatDate(promo.expiresAt)}</Text>
            </View>
          ))}

          <Text style={[styles.sectionTitle, { marginTop: 18 }]}>Expired / Used</Text>
          {expiredPromos.map((promo) => (
            <View key={`${promo.code}-expired`} style={[styles.card, styles.expiredCard]}>
              <Text style={styles.code}>{promo.code}</Text>
              <Text style={styles.amount}>{promo.discount}% off</Text>
              <Text style={styles.meta}>{promo.used ? 'Used' : 'Expired'} · {formatDate(promo.expiresAt)}</Text>
            </View>
          ))}
        </View>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, marginBottom: 16 },
  backBtn: { width: 42, height: 42, borderRadius: 21, justifyContent: 'center', alignItems: 'center', backgroundColor: Colors.surface, marginRight: 12 },
  headerTitle: { color: Colors.textPrimary, fontFamily: 'Outfit_700Bold', fontSize: 26 },
  sectionTitle: { color: Colors.textPrimary, fontFamily: 'Outfit_700Bold', fontSize: 18, marginBottom: 10 },
  card: { backgroundColor: Colors.surface, borderRadius: 18, borderWidth: 1, borderStyle: 'dashed', borderColor: Colors.accent, padding: 16, marginBottom: 12 },
  expiredCard: { borderColor: Colors.textMuted },
  code: { color: Colors.textPrimary, fontFamily: 'Inter_700Bold', fontSize: 20, marginBottom: 8 },
  amount: { color: Colors.accent, fontFamily: 'Outfit_700Bold', fontSize: 18, marginBottom: 4 },
  meta: { color: Colors.textSecondary, fontFamily: 'Inter_400Regular', fontSize: 13 },
  centerState: { alignItems: 'center', justifyContent: 'center', padding: 32, gap: 12 },
  centerTitle: { color: Colors.textPrimary, fontFamily: 'Outfit_700Bold', fontSize: 24 },
  centerText: { color: Colors.textSecondary, fontFamily: 'Inter_500Medium', fontSize: 14, textAlign: 'center' },
});
