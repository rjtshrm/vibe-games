import React, { useState, useCallback, useRef, useEffect, useMemo } from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  PanResponder,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import ViewShot from 'react-native-view-shot';
import { ASCIIText, ScoreBoard, GameOver, GameHint } from '../components';
import { SnakeRenderer } from '../games/snake/renderer';
import {
  createInitialEntities,
  resetEntities,
  SnakeEntities,
  Direction,
  spawnFood,
} from '../games/snake/entities';
import { COLORS, GAME_IDS, SNAKE } from '../utils/constants';
import { gameScreenStyles } from '../utils/gameStyles';
import { useGameHighScores } from '../hooks/useHighScores';
import { gameHaptics } from '../utils/sounds';
import { saveScreenshotToLibrary, shareScreenshot, ShareTarget } from '../utils/share';

const OPPOSITE_DIRECTIONS: Record<Direction, Direction> = {
  up: 'down',
  down: 'up',
  left: 'right',
  right: 'left',
};

const SNAKE_DEMO = [
  '       ^',
  '       |',
  '  ✦    ◉○○○',
  '',
  '  SWIPE UP!',
];

const SNAKE_HINTS = [
  { text: 'SWIPE to change direction', color: 'primary' },
  { text: 'Eat food (✦) to grow', color: 'warning', glow: true },
  { text: 'Don\'t hit walls!', color: 'secondary' },
  { text: 'Don\'t eat yourself!', color: 'secondary' },
  { text: 'Longer = Faster', color: 'textDimmed' },
];

export default function SnakeScreen() {
  const { width } = useWindowDimensions();
  const [entities, setEntities] = useState<SnakeEntities>(() => createInitialEntities());
  const [running, setRunning] = useState(false);
  const [showGameOver, setShowGameOver] = useState(false);
  const [gameOverReason, setGameOverReason] = useState('');
  const [showHint, setShowHint] = useState(true);
  const [isNewBest, setIsNewBest] = useState(false);
  const [finalShotUri, setFinalShotUri] = useState<string | null>(null);
  const { bestScore, saveScore } = useGameHighScores(GAME_IDS.SNAKE);

  const frameRef = useRef<number | undefined>(undefined);
  const gameShotRef = useRef<ViewShot | null>(null);
  const lastMoveTimeRef = useRef<number>(0);
  const runningRef = useRef(false);
  const showHintRef = useRef(true);
  const showGameOverRef = useRef(false);

  useEffect(() => {
    runningRef.current = running;
    showHintRef.current = showHint;
    showGameOverRef.current = showGameOver;
  }, [running, showHint, showGameOver]);

  // Pan responder for swipe detection
  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderRelease: (_, gestureState) => {
        if (!runningRef.current || showHintRef.current || showGameOverRef.current) return;
        const { dx, dy } = gestureState;

        if (Math.abs(dx) < 20 && Math.abs(dy) < 20) return;

        let newDirection: Direction | null = null;

        if (Math.abs(dx) > Math.abs(dy)) {
          newDirection = dx > 0 ? 'right' : 'left';
        } else {
          newDirection = dy > 0 ? 'down' : 'up';
        }

        if (newDirection) {
          gameHaptics.selection();
          setEntities((prev) => {
            if (OPPOSITE_DIRECTIONS[prev.snake.direction] !== newDirection) {
              prev.snake.nextDirection = newDirection!;
            }
            return { ...prev };
          });
        }
      },
    })
  ).current;

  const captureFinalScreenshot = useCallback(async () => {
    try {
      const uri = await gameShotRef.current?.capture?.();
      if (uri) {
        setFinalShotUri(uri);
      }
    } catch (error) {
      setFinalShotUri(null);
    }
  }, []);

  const gameLoop = useCallback((time: number) => {
    if (!running) return;

    setEntities((prev) => {
      if (prev.game.gameOver) return prev;

      // Check if it's time to move
      if (time - lastMoveTimeRef.current < prev.game.speed) {
        frameRef.current = requestAnimationFrame(gameLoop);
        return prev;
      }

      lastMoveTimeRef.current = time;

      const snake = prev.snake;
      const game = prev.game;

      // Apply queued direction change
      snake.direction = snake.nextDirection;

      // Calculate new head position
      const head = snake.body[0];
      let newHead = { ...head };

      switch (snake.direction) {
        case 'up':
          newHead.y = head.y - 1;
          break;
        case 'down':
          newHead.y = head.y + 1;
          break;
        case 'left':
          newHead.x = head.x - 1;
          break;
        case 'right':
          newHead.x = head.x + 1;
          break;
      }

      // Check wall collision
      if (
        newHead.x < 0 ||
        newHead.x >= game.gridWidth ||
        newHead.y < 0 ||
        newHead.y >= game.gridHeight
      ) {
        game.gameOver = true;
        setRunning(false);
        handleGameOver(game.score, 'Hit wall');
        return { ...prev };
      }

      // Check self collision
      if (snake.body.some((segment) => segment.x === newHead.x && segment.y === newHead.y)) {
        game.gameOver = true;
        setRunning(false);
        handleGameOver(game.score, 'Hit your own body');
        return { ...prev };
      }

      // Move snake
      snake.body.unshift(newHead);

      // Check food collision
      const food = prev.food;
      if (newHead.x === food.position.x && newHead.y === food.position.y) {
        // Eat food
        gameHaptics.eatFood();
        game.score += SNAKE.FOOD_SCORE;

        // Increase speed
        game.speed = Math.max(
          SNAKE.MIN_SPEED,
          SNAKE.INITIAL_SPEED - (snake.body.length - SNAKE.INITIAL_LENGTH) * SNAKE.SPEED_DECREMENT
        );

        // Spawn new food
        spawnFood(prev);
      } else {
        // Remove tail
        snake.body.pop();
      }

      return { ...prev };
    });

    frameRef.current = requestAnimationFrame(gameLoop);
  }, [running]);

  useEffect(() => {
    frameRef.current = requestAnimationFrame(gameLoop);
    return () => {
      if (frameRef.current) {
        cancelAnimationFrame(frameRef.current);
      }
    };
  }, [gameLoop]);

  const handleGameOver = async (score: number, reason: string) => {
    await captureFinalScreenshot();
    const newBest = await saveScore(score);
    setIsNewBest(newBest);
    setGameOverReason(reason);
    if (newBest) {
      gameHaptics.newHighScore();
    } else {
      gameHaptics.snakeDeath();
    }
    setShowGameOver(true);
  };

  const handleRestart = () => {
    setShowGameOver(false);
    setGameOverReason('');
    setFinalShotUri(null);
    setEntities(resetEntities());
    setRunning(true);
    lastMoveTimeRef.current = 0;
  };

  const handleHome = () => {
    router.back();
  };

  const handleStartGame = () => {
    setShowHint(false);
    setRunning(true);
    lastMoveTimeRef.current = 0;
  };

  const handleTogglePause = () => {
    if (showHint || showGameOver) return;
    setRunning((prev) => !prev);
    lastMoveTimeRef.current = 0;
  };

  const handleSaveScreenshot = useCallback(async () => {
    if (!finalShotUri) return;
    await saveScreenshotToLibrary(finalShotUri);
  }, [finalShotUri]);

  const handleShareScreenshot = useCallback(
    async (target: ShareTarget) => {
      if (!finalShotUri) return;
      await shareScreenshot(finalShotUri, target);
    },
    [finalShotUri]
  );

  const rendererScale = useMemo(() => {
    if (width >= 430) return 1.42;
    if (width >= 390) return 1.3;
    if (width >= 360) return 1.18;
    return 1.1;
  }, [width]);

  return (
    <SafeAreaView style={gameScreenStyles.container}>
      {/* Header */}
      <View style={gameScreenStyles.header}>
        <TouchableOpacity onPress={handleHome} style={gameScreenStyles.backButton}>
          <ASCIIText color="accent" size="sm">{'< BACK'}</ASCIIText>
        </TouchableOpacity>
        <ASCIIText color="secondary" size="lg" glow>SNAKE</ASCIIText>
        <TouchableOpacity onPress={handleTogglePause} style={gameScreenStyles.pauseButton}>
          <ASCIIText color="warning" size="sm">
            {showHint ? '' : running ? 'PAUSE' : 'PLAY'}
          </ASCIIText>
        </TouchableOpacity>
      </View>

      {/* Score */}
      <ScoreBoard
        score={entities.game.score}
        bestScore={bestScore}
        label="SCORE"
      />

      {/* Game Area */}
      <ViewShot
        ref={gameShotRef}
        style={gameScreenStyles.gameShot}
        options={{ format: 'jpg', quality: 0.9 }}
      >
        <View style={gameScreenStyles.gameArea} {...panResponder.panHandlers}>
          <View style={[gameScreenStyles.rendererWrap, { transform: [{ scale: rendererScale }] }]}>
            <SnakeRenderer
              body={entities.snake.body}
              foodPosition={entities.food.position}
            />
          </View>

          {/* Length indicator */}
          <View style={styles.indicator}>
            <ASCIIText color="textDimmed" size="sm">
              LENGTH: {entities.snake.body.length}
            </ASCIIText>
          </View>
        </View>
      </ViewShot>

      {/* Instructions */}
      <View style={gameScreenStyles.instructions}>
        <ASCIIText color="textDimmed" size="xs" center>
          {running ? 'SWIPE to change direction' : 'PAUSED - tap PLAY to resume'}
        </ASCIIText>
      </View>

      {/* Game Over Modal */}
      <GameOver
        visible={showGameOver}
        score={entities.game.score}
        bestScore={Math.max(bestScore, entities.game.score)}
        isNewBest={isNewBest}
        gameOverReason={gameOverReason}
        screenshotUri={finalShotUri}
        onSaveScreenshot={handleSaveScreenshot}
        onShareScreenshot={handleShareScreenshot}
        onRestart={handleRestart}
        onHome={handleHome}
      />

      {/* Hint Modal */}
      <GameHint
        visible={showHint}
        title="SNAKE"
        demo={SNAKE_DEMO}
        hints={SNAKE_HINTS}
        onStart={handleStartGame}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  indicator: {
    marginTop: 10,
    alignItems: 'center',
  },
});
