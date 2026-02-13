import React, { useEffect } from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { ASCIIText } from '../components/ASCIIText';
import { COLORS, ASCII, GAME_IDS, APP_BUILD } from '../utils/constants';
import { useHighScores } from '../hooks/useHighScores';
import { gameHaptics } from '../utils/sounds';

interface MenuItemProps {
  number: number;
  title: string;
  bestScore: number;
  route: string;
}

function MenuItem({ number, title, bestScore, route }: MenuItemProps) {
  const handlePress = () => {
    gameHaptics.menuSelect();
    router.push(route as any);
  };

  return (
    <TouchableOpacity onPress={handlePress} activeOpacity={0.7} style={styles.menuItem}>
      <View style={styles.menuRow}>
        <ASCIIText color="primary">{ASCII.VERTICAL}</ASCIIText>
        <ASCIIText color="primary" size="md" style={styles.menuContent}>
          {'   '}[{number}] {title.padEnd(14, ' ')}
        </ASCIIText>
        <ASCIIText color="primary">{ASCII.VERTICAL}</ASCIIText>
      </View>
      <View style={styles.menuRow}>
        <ASCIIText color="primary">{ASCII.VERTICAL}</ASCIIText>
        <ASCIIText color="textDimmed" size="sm" style={styles.menuContent}>
          {'       '}Best: {bestScore.toLocaleString().padEnd(8, ' ')}
        </ASCIIText>
        <ASCIIText color="primary">{ASCII.VERTICAL}</ASCIIText>
      </View>
      <View style={styles.menuRow}>
        <ASCIIText color="primary">{ASCII.VERTICAL}</ASCIIText>
        <ASCIIText color="primary" style={styles.menuContent}>
          {'                        '}
        </ASCIIText>
        <ASCIIText color="primary">{ASCII.VERTICAL}</ASCIIText>
      </View>
    </TouchableOpacity>
  );
}

export default function HomeScreen() {
  const { scores, getBest, loading } = useHighScores();

  const menuItems = [
    { number: 1, title: 'STACK TOWER', gameId: GAME_IDS.STACK_TOWER, route: '/stack-tower' },
    { number: 2, title: 'ENDLESS RUN', gameId: GAME_IDS.ENDLESS_RUNNER, route: '/endless-runner' },
    { number: 3, title: 'SNAKE', gameId: GAME_IDS.SNAKE, route: '/snake' },
    { number: 4, title: 'FALLING BLOCKS', gameId: GAME_IDS.FALLING_BLOCKS, route: '/falling-blocks' },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        {/* Title */}
        <View style={styles.titleContainer}>
          <ASCIIText color="primary" center>
            {ASCII.TOP_LEFT}{ASCII.HORIZONTAL.repeat(24)}{ASCII.TOP_RIGHT}
          </ASCIIText>
          <View style={styles.titleRow}>
            <ASCIIText color="primary">{ASCII.VERTICAL}</ASCIIText>
            <ASCIIText color="secondary" size="lg" glow center style={styles.titleText}>
              A S C I I  A R C A D E
            </ASCIIText>
            <ASCIIText color="primary">{ASCII.VERTICAL}</ASCIIText>
          </View>
          <ASCIIText color="primary" center>
            {ASCII.VERTICAL}{ASCII.HORIZONTAL.repeat(24)}{ASCII.VERTICAL}
          </ASCIIText>
        </View>

        {/* Menu Items */}
        {menuItems.map((item) => (
          <MenuItem
            key={item.gameId}
            number={item.number}
            title={item.title}
            bestScore={getBest(item.gameId)}
            route={item.route}
          />
        ))}

        {/* Bottom border */}
        <ASCIIText color="primary" center>
          {ASCII.BOTTOM_LEFT}{ASCII.HORIZONTAL.repeat(24)}{ASCII.BOTTOM_RIGHT}
        </ASCIIText>

        {/* Footer */}
        <View style={styles.footer}>
          <ASCIIText color="textDimmed" size="xs" center>
            Tap to play
          </ASCIIText>
          <ASCIIText color="warning" size="xs" center>
            BUILD: {APP_BUILD}
          </ASCIIText>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  titleContainer: {
    marginBottom: 10,
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'center',
  },
  titleText: {
    width: 192,
    textAlign: 'center',
  },
  menuItem: {
    marginVertical: 0,
  },
  menuRow: {
    flexDirection: 'row',
    justifyContent: 'center',
  },
  menuContent: {
    width: 192,
  },
  footer: {
    marginTop: 30,
  },
});
