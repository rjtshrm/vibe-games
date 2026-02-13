import React from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { ASCIIText } from './ASCIIText';
import { COLORS, ASCII } from '../utils/constants';
import { HighScore } from '../utils/storage';

interface HighScoresProps {
  scores: HighScore[];
  title?: string;
  maxDisplay?: number;
}

export function HighScoresList({
  scores,
  title = 'HIGH SCORES',
  maxDisplay = 5,
}: HighScoresProps) {
  const displayScores = scores.slice(0, maxDisplay);

  return (
    <View style={styles.container}>
      {/* Header */}
      <ASCIIText color="primary" center>
        {ASCII.TOP_LEFT}{ASCII.HORIZONTAL.repeat(24)}{ASCII.TOP_RIGHT}
      </ASCIIText>
      <View style={styles.row}>
        <ASCIIText color="primary">{ASCII.VERTICAL}</ASCIIText>
        <ASCIIText color="accent" size="md" center style={styles.title}>
          {title.padStart(14 + Math.floor(title.length / 2), ' ').padEnd(24, ' ')}
        </ASCIIText>
        <ASCIIText color="primary">{ASCII.VERTICAL}</ASCIIText>
      </View>
      <ASCIIText color="primary" center>
        {ASCII.VERTICAL}{ASCII.HORIZONTAL.repeat(24)}{ASCII.VERTICAL}
      </ASCIIText>

      {/* Scores */}
      {displayScores.length === 0 ? (
        <View style={styles.row}>
          <ASCIIText color="primary">{ASCII.VERTICAL}</ASCIIText>
          <ASCIIText color="textDimmed" center style={styles.content}>
            {'    No scores yet     '}
          </ASCIIText>
          <ASCIIText color="primary">{ASCII.VERTICAL}</ASCIIText>
        </View>
      ) : (
        displayScores.map((score, index) => (
          <View key={index} style={styles.row}>
            <ASCIIText color="primary">{ASCII.VERTICAL}</ASCIIText>
            <ASCIIText
              color={index === 0 ? 'warning' : 'text'}
              style={styles.content}
            >
              {` ${(index + 1).toString().padStart(2, ' ')}. ${score.score.toLocaleString().padStart(12, ' ')}     `}
            </ASCIIText>
            <ASCIIText color="primary">{ASCII.VERTICAL}</ASCIIText>
          </View>
        ))
      )}

      {/* Footer */}
      <ASCIIText color="primary" center>
        {ASCII.BOTTOM_LEFT}{ASCII.HORIZONTAL.repeat(24)}{ASCII.BOTTOM_RIGHT}
      </ASCIIText>
    </View>
  );
}

interface CompactScoreProps {
  score: number;
  label?: string;
}

export function CompactScore({ score, label = 'BEST' }: CompactScoreProps) {
  return (
    <View style={styles.compactContainer}>
      <ASCIIText size="xs" color="textDimmed">
        {label}:
      </ASCIIText>
      <ASCIIText size="xs" color="accent">
        {score.toLocaleString()}
      </ASCIIText>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.background,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'center',
  },
  title: {
    width: 192,
  },
  content: {
    width: 192,
  },
  compactContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
});
