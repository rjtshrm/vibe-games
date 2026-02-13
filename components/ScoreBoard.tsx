import React from 'react';
import { View, StyleSheet } from 'react-native';
import { ASCIIText } from './ASCIIText';
import { COLORS } from '../utils/constants';

interface ScoreBoardProps {
  score: number;
  bestScore?: number;
  label?: string;
  showBest?: boolean;
}

export function ScoreBoard({
  score,
  bestScore = 0,
  label = 'SCORE',
  showBest = true,
}: ScoreBoardProps) {
  const formattedScore = score.toLocaleString();
  const formattedBest = bestScore.toLocaleString();

  return (
    <View style={styles.container}>
      <View style={styles.scoreSection}>
        <ASCIIText size="sm" color="textDimmed">
          {label}
        </ASCIIText>
        <ASCIIText size="xl" color="primary" glow>
          {formattedScore}
        </ASCIIText>
      </View>
      {showBest && (
        <View style={styles.scoreSection}>
          <ASCIIText size="sm" color="textDimmed">
            BEST
          </ASCIIText>
          <ASCIIText size="lg" color={score > bestScore ? 'secondary' : 'accent'}>
            {formattedBest}
          </ASCIIText>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingHorizontal: 16,
    paddingVertical: 6,
    backgroundColor: COLORS.background,
  },
  scoreSection: {
    alignItems: 'center',
  },
});
