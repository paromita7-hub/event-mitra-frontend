import React from 'react';
import { View, Text, StyleSheet, useWindowDimensions } from 'react-native';
import Svg, { Rect, Text as SvgText, G, Line } from 'react-native-svg';
import { Colors } from '../../constants/colors';
import { AnalyticsData } from '../../constants/organizerDummyData';
import Animated, { useAnimatedProps, useSharedValue, withTiming } from 'react-native-reanimated';

const AnimatedRect = Animated.createAnimatedComponent(Rect);

interface RevenueChartProps {
  data: AnalyticsData[];
  height?: number;
  width?: number;
}

export const RevenueChart: React.FC<RevenueChartProps> = ({ data, height = 200, width }) => {
  const { width: SCREEN_WIDTH } = useWindowDimensions();
  const chartWidth = width || SCREEN_WIDTH - 64; // ResponsiveContainer(16*2) + chartContainer(16*2)
  const maxRevenue = Math.max(...data.map(d => d.revenue));
  const barWidth = Math.min(32, (chartWidth - 40) / data.length); // Dynamic bar width
  const gap = (chartWidth - (barWidth * data.length)) / (data.length);

  return (
    <View style={styles.container}>
      <Svg width={chartWidth} height={height}>
        {/* Y Axis Labels */}
        {[0, 0.5, 1].map((p, i) => {
          const y = height - (p * (height - 30)) - 25;
          const val = (p * maxRevenue / 100000).toFixed(1);
          return (
            <G key={i}>
              <Line 
                x1="0" y1={y} x2={chartWidth} y2={y} 
                stroke="rgba(255,255,255,0.05)" 
                strokeWidth="1" 
              />
              <SvgText
                x="0"
                y={y - 5}
                fill={Colors.textMuted}
                fontSize="10"
                fontFamily="Inter_400Regular"
              >
                ₹{val}L
              </SvgText>
            </G>
          );
        })}

        {/* Bars */}
        {data.map((d, i) => {
          const barHeight = (d.revenue / maxRevenue) * (height - 60);
          const x = i * (barWidth + gap);
          const y = height - barHeight - 25;

          return (
            <G key={i}>
              <Rect
                x={x}
                y={y}
                width={barWidth}
                height={barHeight}
                fill={i === data.length - 1 ? Colors.accent : 'rgba(230, 81, 0, 0.3)'}
                rx="4"
              />
              <SvgText
                x={x + barWidth / 2}
                y={height - 5}
                fill={i === data.length - 1 ? 'white' : Colors.textSecondary}
                fontSize="10"
                fontFamily="Inter_500Medium"
                textAnchor="middle"
              >
                {d.month}
              </SvgText>
            </G>
          );
        })}
      </Svg>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: 'transparent',
    paddingTop: 10,
  },
});
