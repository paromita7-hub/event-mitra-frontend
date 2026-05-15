import React from 'react';
import { StyleSheet, View, ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { Colors } from '../constants/colors';

const AnimatedGradient = Animated.createAnimatedComponent(LinearGradient);

type SkeletonProps = {
  style?: ViewStyle;
};

export const SkeletonBlock: React.FC<SkeletonProps> = ({ style }) => {
  const translateX = useSharedValue(-220);

  React.useEffect(() => {
    translateX.value = withRepeat(
      withTiming(220, {
        duration: 1200,
        easing: Easing.linear,
      }),
      -1,
      false,
    );
  }, [translateX]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
  }));

  return (
    <View style={[styles.base, style]}>
      <AnimatedGradient
        colors={[Colors.surface, Colors.surfaceHigh, Colors.surface]}
        start={{ x: 0, y: 0.5 }}
        end={{ x: 1, y: 0.5 }}
        style={[styles.shimmer, animatedStyle]}
      />
    </View>
  );
};

export const HomeSkeleton = () => (
  <View style={styles.homeWrapper}>
    <View style={styles.chipsRow}>
      {Array.from({ length: 6 }).map((_, index) => (
        <SkeletonBlock key={index} style={styles.chip} />
      ))}
    </View>
    {Array.from({ length: 4 }).map((_, index) => (
      <View key={index} style={styles.section}>
        <SkeletonBlock style={styles.sectionHeader} />
        <View style={styles.cardsRow}>
          {Array.from({ length: 3 }).map((__, innerIndex) => (
            <SkeletonBlock key={innerIndex} style={styles.card} />
          ))}
        </View>
      </View>
    ))}
  </View>
);

export const ListSkeleton = ({ count = 4, cardHeight = 140 }: { count?: number; cardHeight?: number }) => (
  <View style={{ padding: 16 }}>
    {Array.from({ length: count }).map((_, index) => (
      <SkeletonBlock
        key={index}
        style={{ height: cardHeight, borderRadius: 20, marginBottom: 16 }}
      />
    ))}
  </View>
);

export const DetailSkeleton = () => (
  <View style={{ padding: 16 }}>
    <SkeletonBlock style={{ height: 300, borderRadius: 24, marginBottom: 20 }} />
    <SkeletonBlock style={{ width: '65%', height: 28, borderRadius: 10, marginBottom: 12 }} />
    <SkeletonBlock style={{ width: '40%', height: 16, borderRadius: 8, marginBottom: 18 }} />
    <SkeletonBlock style={{ width: '100%', height: 16, borderRadius: 8, marginBottom: 10 }} />
    <SkeletonBlock style={{ width: '92%', height: 16, borderRadius: 8, marginBottom: 10 }} />
    <SkeletonBlock style={{ width: '75%', height: 16, borderRadius: 8, marginBottom: 24 }} />
    {Array.from({ length: 4 }).map((_, index) => (
      <SkeletonBlock
        key={index}
        style={{ width: '100%', height: 54, borderRadius: 16, marginBottom: 12 }}
      />
    ))}
  </View>
);

const styles = StyleSheet.create({
  base: {
    backgroundColor: Colors.surface,
    overflow: 'hidden',
  },
  shimmer: {
    ...StyleSheet.absoluteFillObject,
    width: '60%',
    opacity: 0.65,
  },
  homeWrapper: {
    paddingTop: 12,
  },
  chipsRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    marginBottom: 20,
  },
  chip: {
    width: 96,
    height: 40,
    borderRadius: 100,
    marginRight: 10,
  },
  section: {
    marginBottom: 24,
  },
  sectionHeader: {
    height: 22,
    width: 180,
    borderRadius: 10,
    marginHorizontal: 16,
    marginBottom: 16,
  },
  cardsRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
  },
  card: {
    width: 260,
    height: 180,
    borderRadius: 24,
    marginRight: 16,
  },
});
