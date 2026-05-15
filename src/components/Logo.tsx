import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Svg, { Path, Rect, Text as SvgText, Defs, LinearGradient, Stop, G } from 'react-native-svg';
import { Colors } from '../constants/colors';

interface LogoProps {
  size?: 'sm' | 'md' | 'lg';
  showTagline?: boolean;
}

export const Logo: React.FC<LogoProps> = ({ size = 'md', showTagline = true }) => {
  const iconSize = size === 'sm' ? 36 : size === 'md' ? 48 : 64;
  const fontSize = size === 'sm' ? 18 : size === 'md' ? 24 : 32;

  return (
    <View style={styles.container}>
      <View style={[styles.logoWrapper, { width: iconSize, height: iconSize }]}>
        <Svg width={iconSize} height={iconSize} viewBox="0 0 100 100">
          <Defs>
            {/* Darker premium orange gradient */}
            <LinearGradient id="orangeGrad" x1="0" y1="0" x2="1" y2="1">
              <Stop offset="0" stopColor="#E65100" />
              <Stop offset="0.5" stopColor="#F57C00" />
              <Stop offset="1" stopColor="#D84315" />
            </LinearGradient>
          </Defs>

          {/* Elegant Hexagon-like Diamond Frame */}
          <Path
            d="M 50 5 L 90 25 L 90 75 L 50 95 L 10 75 L 10 25 Z"
            fill={Colors.bg}
            stroke="url(#orangeGrad)"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          
          {/* Decorative Sparkle */}
          <Path
            d="M 75 20 L 77 25 L 82 27 L 77 29 L 75 34 L 73 29 L 68 27 L 73 25 Z"
            fill="url(#orangeGrad)"
          />

          {/* Interlocking Monogram Effect */}
          <G transform="translate(0, 5)">
            <SvgText
              fill="url(#orangeGrad)"
              fontSize="38"
              fontWeight="bold"
              x="38"
              y="58"
              textAnchor="middle"
              fontFamily="Outfit_700Bold"
              letterSpacing="-2"
            >
              E
            </SvgText>
            <SvgText
              fill="white"
              fontSize="38"
              fontWeight="bold"
              x="62"
              y="58"
              textAnchor="middle"
              fontFamily="Outfit_700Bold"
              letterSpacing="-2"
              opacity="0.9"
            >
              M
            </SvgText>
          </G>
          
          <Rect x="30" y="65" width="40" height="1.5" rx="1" fill="url(#orangeGrad)" opacity="0.6" />
        </Svg>
      </View>
      
      {size !== 'sm' && (
        <View style={styles.textWrapper}>
          <View style={styles.wordmarkRow}>
            <Text style={[styles.wordmark, { fontSize }]}>Event</Text>
            <Text style={[styles.wordmark, { fontSize, color: Colors.accent }]}>Mitra</Text>
          </View>
          {(size === 'lg' || (size === 'md' && showTagline)) && (
            <Text style={styles.tagline}>Your partner in every celebration.</Text>
          )}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  logoWrapper: {
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: Colors.accent,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 8,
  },
  textWrapper: {
    marginLeft: 14,
  },
  wordmarkRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  wordmark: {
    color: Colors.textPrimary,
    fontFamily: 'Outfit_700Bold',
    letterSpacing: -0.5,
  },
  tagline: {
    color: Colors.textSecondary,
    fontFamily: 'Inter_500Medium_Italic',
    fontSize: 10,
    marginTop: -2,
    letterSpacing: 0.2,
  },
});
