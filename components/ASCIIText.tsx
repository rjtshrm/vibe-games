import React from 'react';
import { Text, TextStyle, StyleSheet } from 'react-native';
import { COLORS } from '../utils/constants';

interface ASCIITextProps {
  children: React.ReactNode;
  style?: TextStyle;
  color?: keyof typeof COLORS | string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | 'xxl';
  glow?: boolean;
  center?: boolean;
}

const SIZES = {
  xs: 10,
  sm: 12,
  md: 14,
  lg: 18,
  xl: 24,
  xxl: 32,
};

export function ASCIIText({
  children,
  style,
  color = 'primary',
  size = 'md',
  glow = false,
  center = false,
}: ASCIITextProps) {
  const textColor = color in COLORS ? COLORS[color as keyof typeof COLORS] : color;
  const fontSize = SIZES[size];

  return (
    <Text
      style={[
        styles.base,
        {
          color: textColor,
          fontSize,
          textAlign: center ? 'center' : 'left',
        },
        glow && {
          textShadowColor: textColor,
          textShadowOffset: { width: 0, height: 0 },
          textShadowRadius: 8,
        },
        style,
      ]}
    >
      {children}
    </Text>
  );
}

const styles = StyleSheet.create({
  base: {
    fontFamily: 'Courier',
    fontWeight: '600',
  },
});
