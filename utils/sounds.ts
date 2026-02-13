import * as Haptics from 'expo-haptics';

export const haptics = {
  light: () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light),
  medium: () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium),
  heavy: () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy),
  success: () => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success),
  warning: () => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning),
  error: () => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error),
  selection: () => Haptics.selectionAsync(),
};

// Game-specific haptic patterns
export const gameHaptics = {
  // Stack Tower
  blockDrop: () => haptics.medium(),
  perfectStack: () => haptics.success(),
  stackMiss: () => haptics.warning(),

  // Snake
  eatFood: () => haptics.light(),
  snakeDeath: () => haptics.error(),

  // Endless Runner
  collectItem: () => haptics.light(),
  hitObstacle: () => haptics.error(),
  laneChange: () => haptics.selection(),

  // Falling Blocks
  lineClear: () => haptics.medium(),
  tetris: () => haptics.success(), // 4 lines
  pieceLock: () => haptics.light(),
  gameOver: () => haptics.error(),

  // General
  buttonPress: () => haptics.selection(),
  menuSelect: () => haptics.light(),
  newHighScore: () => haptics.success(),
  selection: () => haptics.selection(),
};
