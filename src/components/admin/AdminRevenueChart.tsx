import React from 'react';
import { View, Text, StyleSheet, useWindowDimensions } from 'react-native';
import Svg, { Rect, G, Line, Text as SvgText } from 'react-native-svg';
import { Colors } from '../../constants/colors';
import type { RevenueChartPoint } from '../../services/adminService';

type Props = { data: RevenueChartPoint[]; height?: number };

export const AdminRevenueChart: React.FC<Props> = ({ data, height = 200 }) => {
  const { width: screenWidth } = useWindowDimensions();
  const chartWidth = screenWidth - 48;
  const maxVal = Math.max(...data.map((d) => d.grossRevenue), 1);
  const barWidth = Math.min(28, (chartWidth - 40) / Math.max(data.length, 1));
  const gap = (chartWidth - barWidth * data.length) / Math.max(data.length, 1);

  return (
    <View style={styles.wrap}>
      <Svg width={chartWidth} height={height}>
        {data.map((d, i) => {
          const totalH = (d.grossRevenue / maxVal) * (height - 50);
          const payoutH = d.grossRevenue ? (d.payouts / d.grossRevenue) * totalH : 0;
          const commH = d.grossRevenue ? (d.commission / d.grossRevenue) * totalH : 0;
          const pendingH = Math.max(0, totalH - payoutH - commH);
          const x = i * (barWidth + gap);
          const baseY = height - 28;
          return (
            <G key={d.month}>
              <Rect x={x} y={baseY - payoutH - commH - pendingH} width={barWidth} height={pendingH} fill={Colors.textMuted} rx={3} />
              <Rect x={x} y={baseY - payoutH - commH} width={barWidth} height={commH} fill={Colors.accent} rx={3} />
              <Rect x={x} y={baseY - payoutH} width={barWidth} height={payoutH} fill={Colors.accentBlue} rx={3} />
              <SvgText x={x + barWidth / 2} y={height - 8} fill={Colors.textSecondary} fontSize={9} textAnchor="middle">
                {d.month}
              </SvgText>
            </G>
          );
        })}
        <Line x1={0} y1={height - 28} x2={chartWidth} y2={height - 28} stroke={Colors.border} />
      </Svg>
      <View style={styles.legend}>
        <LegendDot color={Colors.accentBlue} label="Organizer payout" />
        <LegendDot color={Colors.accent} label="Commission" />
        <LegendDot color={Colors.textMuted} label="Pending" />
      </View>
    </View>
  );
};

const LegendDot = ({ color, label }: { color: string; label: string }) => (
  <View style={styles.legendItem}>
    <View style={[styles.dot, { backgroundColor: color }]} />
    <Text style={styles.legendText}>{label}</Text>
  </View>
);

const styles = StyleSheet.create({
  wrap: { marginVertical: 8 },
  legend: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginTop: 8, paddingHorizontal: 4 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  legendText: { color: Colors.textSecondary, fontSize: 11, fontFamily: 'Inter_400Regular' },
});
