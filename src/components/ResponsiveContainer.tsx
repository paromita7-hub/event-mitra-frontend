import React from 'react';
import { View, StyleSheet, useWindowDimensions, ViewStyle } from 'react-native';
import { useResponsive } from '../hooks/useResponsive';

interface ResponsiveContainerProps {
  children: React.ReactNode;
  style?: ViewStyle;
  maxWidth?: number;
}

export const ResponsiveContainer: React.FC<ResponsiveContainerProps> = ({ 
  children, 
  style, 
  maxWidth = 1200 
}) => {
  const { isLarge, isMedium } = useResponsive();
  const { width } = useWindowDimensions();

  const containerStyle: ViewStyle = {
    maxWidth: maxWidth,
    width: '100%',
    alignSelf: 'center',
    paddingHorizontal: isLarge ? 24 : isMedium ? 20 : 16,
    ...style,
  };

  return (
    <View style={containerStyle}>
      {children}
    </View>
  );
};
