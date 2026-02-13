import React from 'react';
import { View, StyleSheet } from 'react-native';
import { ASCII, COLORS } from '../utils/constants';
import { ASCIIText } from './ASCIIText';

type AsciiColor = keyof typeof COLORS;

interface AsciiFrameProps {
  rows: string[];
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | 'xxl';
  borderColor?: AsciiColor;
  defaultRowColor?: AsciiColor;
  getRowColor?: (rowIndex: number) => AsciiColor;
  innerPadding?: number;
}

const EMPTY = '\u00A0';

function normalizeRow(row: string, width: number): string {
  const chars = Array.from(row);
  if (chars.length === width) return row;
  if (chars.length > width) return chars.slice(0, width).join('');
  return row + EMPTY.repeat(width - chars.length);
}

export function AsciiFrame({
  rows,
  size = 'md',
  borderColor = 'primary',
  defaultRowColor = 'accent',
  getRowColor,
  innerPadding = 1,
}: AsciiFrameProps) {
  const contentWidth = Math.max(1, ...rows.map((row) => Array.from(row).length));
  const borderWidth = contentWidth + innerPadding * 2;

  return (
    <View style={styles.container}>
      <ASCIIText color={borderColor} size={size}>
        {ASCII.TOP_LEFT}{ASCII.HORIZONTAL.repeat(borderWidth)}{ASCII.TOP_RIGHT}
      </ASCIIText>

      {rows.map((rawRow, rowIndex) => {
        const row = normalizeRow(rawRow, contentWidth);
        const rowColor = getRowColor?.(rowIndex) ?? defaultRowColor;

        return (
          <View key={rowIndex} style={styles.row}>
            <ASCIIText color={borderColor} size={size}>{ASCII.VERTICAL}</ASCIIText>
            <ASCIIText color={rowColor} size={size}>
              {EMPTY.repeat(innerPadding)}{row}{EMPTY.repeat(innerPadding)}
            </ASCIIText>
            <ASCIIText color={borderColor} size={size}>{ASCII.VERTICAL}</ASCIIText>
          </View>
        );
      })}

      <ASCIIText color={borderColor} size={size}>
        {ASCII.BOTTOM_LEFT}{ASCII.HORIZONTAL.repeat(borderWidth)}{ASCII.BOTTOM_RIGHT}
      </ASCIIText>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  row: {
    flexDirection: 'row',
  },
});
