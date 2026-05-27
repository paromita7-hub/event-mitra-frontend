import React from 'react';
import { View, Text, StyleSheet, ImageBackground, TouchableOpacity, Dimensions } from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Feather } from '@expo/vector-icons';
import Animated, { FadeInDown, useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { Colors } from '../../constants/colors';
import { Logo } from '../../components/Logo';

const { width, height } = Dimensions.get('window');

export default function WelcomeScreen() {
  const router = useRouter();

  return (
    <View style={styles.container}>
      <ImageBackground
        source={{
          uri: 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=1200&q=80',
        }}
        style={StyleSheet.absoluteFill}
        resizeMode="cover"
      />
      
      <LinearGradient
        colors={['transparent', 'rgba(10, 15, 30, 0.7)', Colors.bg]}
        locations={[0, 0.3, 0.65]}
        style={StyleSheet.absoluteFill}
      />

      <View style={styles.content}>
        <Animated.View entering={FadeInDown.delay(200).duration(800)} style={styles.logoContainer}>
          <Logo size="lg" />
        </Animated.View>

        <View style={styles.bottomSection}>
          <Animated.View entering={FadeInDown.delay(400).duration(800)}>
            <Text style={styles.headline}>Begin Your Celebration Journey</Text>
            <Text style={styles.subtext}>
              Book dream venues or grow your event business — choose your path
            </Text>
          </Animated.View>

          <View style={styles.cardsContainer}>
            <RoleCard
              index={0}
              title="I'm looking for events"
              subtitle="Book venues & buy tickets"
              emoji="🎉"
              onPress={() => router.push('/auth/customer/sign-in' as any)}
            />
            <RoleCard
              index={1}
              title="I organize events"
              subtitle="List venues & manage bookings"
              emoji="🎪"
              onPress={() => router.push('/auth/organizer/sign-in' as any)}
            />
          </View>

          <Animated.View entering={FadeInDown.delay(1000).duration(800)} style={styles.footer}>
            <Text style={styles.footerText}>
              By continuing you agree to our{' '}
              <Text style={styles.linkText}>Terms of Service</Text> and{' '}
              <Text style={styles.linkText}>Privacy Policy</Text>
            </Text>
            <TouchableOpacity onPress={() => router.push('/admin/sign-in' as any)}>
              <Text style={styles.adminLink}>Platform Admin</Text>
            </TouchableOpacity>
          </Animated.View>
        </View>
      </View>
    </View>
  );
}

function RoleCard({ title, subtitle, emoji, onPress, index }: any) {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    scale.value = withSpring(0.97);
  };

  const handlePressOut = () => {
    scale.value = withSpring(1);
  };

  return (
    <Animated.View entering={FadeInDown.delay(600 + index * 150).springify()}>
      <TouchableOpacity
        activeOpacity={0.9}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        onPress={onPress}
      >
        <Animated.View style={[styles.card, animatedStyle]}>
          <View style={styles.emojiContainer}>
            <Text style={styles.emojiText}>{emoji}</Text>
          </View>
          <View style={styles.cardContent}>
            <Text style={styles.cardTitle}>{title}</Text>
            <Text style={styles.cardSubtitle}>{subtitle}</Text>
          </View>
          <Feather name="chevron-right" size={20} color={Colors.accent} />
        </Animated.View>
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.bg,
  },
  content: {
    flex: 1,
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingBottom: 40,
    paddingTop: height * 0.15,
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 40,
  },
  bottomSection: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  headline: {
    fontFamily: 'Outfit_700Bold',
    fontSize: 28,
    color: 'white',
    textAlign: 'center',
    marginBottom: 8,
  },
  subtext: {
    fontFamily: 'Inter_400Regular',
    fontSize: 15,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginBottom: 40,
    lineHeight: 22,
  },
  cardsContainer: {
    gap: 12,
    marginBottom: 40,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderColor: Colors.accent,
    borderWidth: 1.5,
    borderRadius: 20,
    height: 80,
    paddingHorizontal: 20,
  },
  emojiContainer: {
    marginRight: 16,
  },
  emojiText: {
    fontSize: 32,
  },
  cardContent: {
    flex: 1,
  },
  cardTitle: {
    fontFamily: 'Outfit_600SemiBold',
    fontSize: 17,
    color: 'white',
  },
  cardSubtitle: {
    fontFamily: 'Inter_400Regular',
    fontSize: 13,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  footer: {
    alignItems: 'center',
  },
  footerText: {
    fontFamily: 'Inter_400Regular',
    fontSize: 12,
    color: Colors.textMuted,
    textAlign: 'center',
    lineHeight: 18,
  },
  linkText: {
    color: Colors.accent,
  },
  adminLink: {
    fontFamily: 'Inter_400Regular',
    fontSize: 11,
    color: Colors.textMuted,
    marginTop: 12,
  },
});
