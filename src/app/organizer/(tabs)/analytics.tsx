import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, useWindowDimensions, ActivityIndicator } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import Svg, { Path, Circle } from 'react-native-svg';

import { Colors } from '../../../constants/colors';
import { DashboardStatCard } from '../../../components/organizer/DashboardStatCard';
import { RevenueChart } from '../../../components/organizer/RevenueChart';
import { getOrganizerAnalytics } from '../../../services/organizerApi';

const BookingTrendCurve = ({ data }: { data: Array<{ month: string; count: number }> }) => {
  const { width: SCREEN_WIDTH } = useWindowDimensions();
  const h = 100;
  const w = Math.min(SCREEN_WIDTH - 80, 1120); 
  const maxVal = Math.max(...data.map(d => d.count), 1);
  const points = data.map((d, i) => ({
    x: data.length > 1 ? (i * (w / (data.length - 1))) : w / 2,
    y: h - (d.count / maxVal * (h - 20)) - 10
  }));

  const d = points.reduce((acc, p, i) => 
    i === 0 ? `M ${p.x},${p.y}` : `${acc} L ${p.x},${p.y}`, ''
  );

  return (
    <View style={styles.trendContainer}>
      <Svg height={h} width={w}>
        <Path d={d} stroke={Colors.accentBlue} strokeWidth="3" fill="none" />
        {points.map((p, i) => (
          <Circle key={i} cx={p.x} cy={p.y} r="4" fill={Colors.accent} />
        ))}
      </Svg>
    </View>
  );
};

import { useResponsive } from '../../../hooks/useResponsive';
import { useOrganizerTabBarInsets } from '../../../hooks/useOrganizerTabBarInsets';
import { ResponsiveContainer } from '../../../components/ResponsiveContainer';

export default function AnalyticsScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { isLarge, isSmall } = useResponsive();
  const { scrollPaddingBottom } = useOrganizerTabBarInsets();
  const [period, setPeriod] = useState<'1m' | '3m' | '6m' | '1y'>('6m');
  const [analytics, setAnalytics] = useState<Awaited<ReturnType<typeof getOrganizerAnalytics>> | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadAnalytics = useCallback(async () => {
    try {
      setError(null);
      const data = await getOrganizerAnalytics(period);
      setAnalytics(data);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'Unable to load analytics.');
    } finally {
      setIsLoading(false);
    }
  }, [period]);

  useEffect(() => {
    setIsLoading(true);
    void loadAnalytics();
  }, [loadAnalytics]);

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <ResponsiveContainer>
        <View style={[styles.header, isSmall && styles.headerStacked]}>
          <Text style={styles.title}>Analytics</Text>
          <View style={[styles.periodRow, isSmall && styles.periodRowWrap]}>
            {(['1m', '3m', '6m', '1y'] as const).map((value) => (
              <TouchableOpacity
                key={value}
                style={[styles.periodBtn, period === value && styles.periodBtnActive]}
                onPress={() => setPeriod(value)}
              >
                <Text style={[styles.periodText, period === value && styles.periodTextActive]}>
                  {value.toUpperCase()}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </ResponsiveContainer>

      <ScrollView 
        showsVerticalScrollIndicator={false} 
        contentContainerStyle={{ paddingBottom: scrollPaddingBottom }}
      >
        <ResponsiveContainer>
          {isLoading ? (
            <View style={styles.loadingState}>
              <ActivityIndicator color={Colors.accent} />
              <Text style={styles.loadingText}>Loading analytics...</Text>
            </View>
          ) : error ? (
            <View style={styles.loadingState}>
              <Text style={styles.errorTitle}>Analytics unavailable</Text>
              <Text style={styles.loadingText}>{error}</Text>
            </View>
          ) : analytics ? (
            <>
          {/* Summary Grid */}
          <View style={styles.statsGrid}>
            <View style={isLarge ? styles.gridItem : { flex: 1, minWidth: '45%' }}>
              <DashboardStatCard 
                icon="dollar-sign" 
                value={`₹${new Intl.NumberFormat('en-IN', { notation: 'compact', maximumFractionDigits: 1 }).format(analytics.summary.totalRevenue)}`}
                label="Total Revenue" 
              />
            </View>
            <View style={isLarge ? styles.gridItem : { flex: 1, minWidth: '45%' }}>
              <DashboardStatCard 
                icon="calendar" 
                value={String(analytics.summary.totalBookings)} 
                label="Total Bookings" 
              />
            </View>
            <View style={isLarge ? styles.gridItem : { flex: 1, minWidth: '45%' }}>
              <DashboardStatCard 
                icon="percent" 
                value={`₹${new Intl.NumberFormat('en-IN', { notation: 'compact', maximumFractionDigits: 1 }).format(analytics.summary.commissionPaid)}`}
                label="Comm. Paid" 
              />
            </View>
            <View style={isLarge ? styles.gridItem : { flex: 1, minWidth: '45%' }}>
              <DashboardStatCard 
                icon="star" 
                value={analytics.summary.avgRating.toFixed(1)} 
                label="Avg Rating" 
              />
            </View>
          </View>

          <View style={isLarge ? styles.desktopRow : {}}>
            <View style={isLarge ? { flex: 1 } : {}}>
              {/* Revenue Chart */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Revenue Growth</Text>
                <View style={styles.chartCard}>
                  <RevenueChart data={analytics.revenueByMonth} height={220} />
                </View>
              </View>

              {/* Booking Trends */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Booking Trends</Text>
                <View style={styles.chartCard}>
                  <BookingTrendCurve data={analytics.bookingTrend} />
                  <View style={styles.chartMonths}>
                    {analytics.bookingTrend.map(d => <Text key={d.month} style={styles.chartMonthText}>{d.month}</Text>)}
                  </View>
                </View>
              </View>
            </View>

            <View style={isLarge ? { flex: 1 } : {}}>
              {/* Top Venues */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Top Performing Venues</Text>
                <View style={styles.listCard}>
                  {analytics.topVenues.map((item, index) => (
                    <View key={item.venue._id} style={[styles.listItem, index === 0 && { borderTopWidth: 0 }]}>
                      <View style={[styles.rankBadge, index === 0 && { backgroundColor: Colors.accent }]}>
                        <Text style={[styles.rankText, index === 0 && { color: 'white' }]}>{index + 1}</Text>
                      </View>
                      <View style={styles.listItemContent}>
                        <Text style={styles.venueName}>{item.venue.name}</Text>
                        <Text style={styles.venueStats}>
                          {item.bookings} bookings · ₹{(item.revenue / 100000).toFixed(1)}L revenue
                        </Text>
                      </View>
                      <Text style={styles.venueRating}>⭐ {(item.rating || 0).toFixed(1)}</Text>
                    </View>
                  ))}
                </View>
              </View>

              {/* Event Type Breakdown */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Revenue by Event Type</Text>
                <View style={styles.listCard}>
                  {analytics.eventTypeBreakdown.map(item => (
                    <View key={item.type} style={styles.progressItem}>
                      <View style={styles.progressInfo}>
                        <Text style={styles.progressLabel}>{item.type}</Text>
                        <Text style={styles.progressValue}>{item.percentage}%</Text>
                      </View>
                      <View style={styles.progressBg}>
                        <View style={[styles.progressFill, { width: `${item.percentage}%` }]} />
                      </View>
                    </View>
                  ))}
                </View>
              </View>
            </View>
          </View>

          {/* Commission Summary */}
          <View style={styles.commissionSection}>
            <View style={styles.commissionCard}>
              <View style={styles.commissionLeftBorder} />
              <View style={styles.commissionContent}>
                <Text style={styles.commissionText}>
                  EventMitra earned <Text style={{ color: Colors.accent }}>₹{analytics.commissionSummary.commission.toLocaleString('en-IN')}</Text> in commission for this period.
                </Text>
                <TouchableOpacity onPress={() => router.push('/organizer/payouts')}>
                  <Text style={styles.commissionLink}>View Payout History</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
            </>
          ) : null}
        </ResponsiveContainer>
      </ScrollView>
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
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
  },
  headerStacked: {
    flexDirection: 'column',
    alignItems: 'flex-start',
    gap: 12,
  },
  periodRowWrap: {
    flexWrap: 'wrap',
  },
  title: {
    color: 'white',
    fontSize: 28,
    fontFamily: 'Outfit_700Bold',
  },
  periodRow: {
    flexDirection: 'row',
    gap: 8,
  },
  periodBtn: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  periodText: {
    color: Colors.accent,
    fontSize: 13,
    fontFamily: 'Inter_600SemiBold',
  },
  periodBtnActive: {
    backgroundColor: Colors.accent,
    borderColor: Colors.accent,
  },
  periodTextActive: {
    color: 'white',
  },
  loadingState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
    gap: 12,
  },
  loadingText: {
    color: Colors.textSecondary,
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
    textAlign: 'center',
  },
  errorTitle: {
    color: 'white',
    fontSize: 18,
    fontFamily: 'Outfit_700Bold',
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 24,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    color: 'white',
    fontSize: 18,
    fontFamily: 'Outfit_700Bold',
    marginBottom: 16,
  },
  chartCard: {
    backgroundColor: Colors.surface,
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  trendContainer: {
    alignItems: 'center',
    marginTop: 10,
  },
  chartMonths: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 12,
    paddingHorizontal: 10,
  },
  chartMonthText: {
    color: Colors.textMuted,
    fontSize: 11,
    fontFamily: 'Inter_500Medium',
  },
  listCard: {
    backgroundColor: Colors.surface,
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  rankBadge: {
    width: 24,
    height: 24,
    borderRadius: 6,
    backgroundColor: 'rgba(255,255,255,0.05)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  rankText: {
    color: Colors.textSecondary,
    fontSize: 12,
    fontFamily: 'Inter_600SemiBold',
  },
  listItemContent: {
    flex: 1,
  },
  venueName: {
    color: 'white',
    fontSize: 14,
    fontFamily: 'Inter_600SemiBold',
  },
  venueStats: {
    color: Colors.textSecondary,
    fontSize: 12,
    marginTop: 2,
  },
  venueRating: {
    color: Colors.warning,
    fontSize: 13,
    fontFamily: 'Inter_600SemiBold',
  },
  progressItem: {
    marginBottom: 16,
  },
  progressInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  progressLabel: {
    color: 'white',
    fontSize: 13,
    fontFamily: 'Inter_500Medium',
  },
  progressValue: {
    color: Colors.textSecondary,
    fontSize: 12,
  },
  progressBg: {
    height: 8,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: Colors.accent,
    borderRadius: 4,
  },
  commissionSection: {
    marginBottom: 24,
  },
  commissionCard: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    flexDirection: 'row',
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  commissionLeftBorder: {
    width: 4,
    backgroundColor: Colors.accent,
  },
  commissionContent: {
    flex: 1,
    padding: 16,
  },
  commissionText: {
    color: Colors.textSecondary,
    fontSize: 14,
    lineHeight: 20,
    fontFamily: 'Inter_400Regular',
    marginBottom: 8,
  },
  commissionLink: {
    color: Colors.accent,
    fontSize: 14,
    fontFamily: 'Inter_600SemiBold',
  },
  desktopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  gridItem: {
    flex: 1,
    minWidth: '22%',
  },
});
