import React from 'react';
import { View, StyleSheet, TouchableOpacity, Modal } from 'react-native';
import { ASCIIText } from './ASCIIText';
import { COLORS, ASCII } from '../utils/constants';
import { gameHaptics } from '../utils/sounds';

interface HintLine {
  text: string;
  color?: keyof typeof COLORS | string;
  glow?: boolean;
}

interface GameHintProps {
  visible: boolean;
  title: string;
  demo: string[];
  hints: HintLine[];
  onStart: () => void;
}

export function GameHint({
  visible,
  title,
  demo,
  hints,
  onStart,
}: GameHintProps) {
  const handleStart = () => {
    gameHaptics.buttonPress();
    onStart();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
    >
      <View style={styles.overlay}>
        <View style={styles.container}>
          {/* Top border */}
          <ASCIIText color="primary" center>
            {ASCII.TOP_LEFT}{ASCII.HORIZONTAL.repeat(26)}{ASCII.TOP_RIGHT}
          </ASCIIText>

          {/* Title */}
          <View style={styles.row}>
            <ASCIIText color="primary">{ASCII.VERTICAL}</ASCIIText>
            <ASCIIText color="accent" size="sm" center style={styles.title}>
              HOW TO PLAY
            </ASCIIText>
            <ASCIIText color="primary">{ASCII.VERTICAL}</ASCIIText>
          </View>

          {/* Game Title */}
          <View style={styles.row}>
            <ASCIIText color="primary">{ASCII.VERTICAL}</ASCIIText>
            <ASCIIText color="secondary" size="md" glow center style={styles.content}>
              {title}
            </ASCIIText>
            <ASCIIText color="primary">{ASCII.VERTICAL}</ASCIIText>
          </View>

          {/* Divider */}
          <ASCIIText color="primary" center>
            {ASCII.VERTICAL}{ASCII.HORIZONTAL.repeat(26)}{ASCII.VERTICAL}
          </ASCIIText>

          {/* Demo */}
          <View style={styles.row}>
            <ASCIIText color="primary">{ASCII.VERTICAL}</ASCIIText>
            <ASCIIText color="textDimmed" size="xs" center style={styles.content}>
              {'          DEMO          '}
            </ASCIIText>
            <ASCIIText color="primary">{ASCII.VERTICAL}</ASCIIText>
          </View>

          {demo.map((line, index) => (
            <View key={`demo-${index}`} style={styles.row}>
              <ASCIIText color="primary">{ASCII.VERTICAL}</ASCIIText>
              <ASCIIText color="accent" size="xs" center style={styles.content}>
                {line.padStart(13 + Math.floor(line.length / 2), ' ').padEnd(26, ' ')}
              </ASCIIText>
              <ASCIIText color="primary">{ASCII.VERTICAL}</ASCIIText>
            </View>
          ))}

          {/* Divider */}
          <ASCIIText color="primary" center>
            {ASCII.VERTICAL}{ASCII.HORIZONTAL.repeat(26)}{ASCII.VERTICAL}
          </ASCIIText>

          {/* Hints */}
          {hints.map((hint, index) => (
            <View key={`hint-${index}`} style={styles.row}>
              <ASCIIText color="primary">{ASCII.VERTICAL}</ASCIIText>
              <ASCIIText
                color={hint.color || 'text'}
                size="xs"
                glow={hint.glow}
                style={styles.content}
              >
                {' '}{hint.text.padEnd(25, ' ')}
              </ASCIIText>
              <ASCIIText color="primary">{ASCII.VERTICAL}</ASCIIText>
            </View>
          ))}

          {/* Empty row */}
          <View style={styles.row}>
            <ASCIIText color="primary">{ASCII.VERTICAL}</ASCIIText>
            <ASCIIText style={styles.content}>{'                          '}</ASCIIText>
            <ASCIIText color="primary">{ASCII.VERTICAL}</ASCIIText>
          </View>

          {/* Start Button */}
          <TouchableOpacity onPress={handleStart} activeOpacity={0.7}>
            <View style={styles.row}>
              <ASCIIText color="primary">{ASCII.VERTICAL}</ASCIIText>
              <ASCIIText color="primary" size="md" glow center style={styles.button}>
                {'    '}[ TAP TO START ]{'    '}
              </ASCIIText>
              <ASCIIText color="primary">{ASCII.VERTICAL}</ASCIIText>
            </View>
          </TouchableOpacity>

          {/* Bottom border */}
          <ASCIIText color="primary" center>
            {ASCII.BOTTOM_LEFT}{ASCII.HORIZONTAL.repeat(26)}{ASCII.BOTTOM_RIGHT}
          </ASCIIText>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.9)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  container: {
    backgroundColor: COLORS.background,
    padding: 10,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'center',
  },
  title: {
    width: 208,
  },
  content: {
    width: 208,
  },
  button: {
    width: 208,
    paddingVertical: 8,
  },
});
