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
import { RunnerRenderer } from '../games/endless-runner/renderer';
import {
  createInitialEntities,
  resetEntities,
  RunnerEntities,
} from '../games/endless-runner/entities';
import { COLORS, GAME_IDS, ENDLESS_RUNNER } from '../utils/constants';
import { gameScreenStyles } from '../utils/gameStyles';
import { useGameHighScores } from '../hooks/useHighScores';
import { gameHaptics } from '../utils/sounds';
import { saveScreenshotToLibrary, shareScreenshot, ShareTarget } from '../utils/share';

const RUNNER_DEMO = [
  '  ·   #   ·   *   ·',
  '  ·   |   ·   |   ·',
  '  ·   v   ·   v   ·',
  '  ·  <--  @  -->  ·',
  '      SWIPE L/R',
];

const RUNNER_HINTS = [
  { text: 'SWIPE LEFT/RIGHT to dodge', color: 'primary' },
  { text: 'Avoid obstacles (#)', color: 'secondary' },
  { text: 'Collect items (*) +50pts', color: 'warning', glow: true },
  { text: 'Distance = Score', color: 'textDimmed' },
  { text: 'Speed increases over time', color: 'textDimmed' },
];

export default function EndlessRunnerScreen() {
  const { width } = useWindowDimensions();
  const [entities, setEntities] = useState<RunnerEntities>(() => createInitialEntities());
  const [running, setRunning] = useState(false);
  const [showGameOver, setShowGameOver] = useState(false);
  const [gameOverReason, setGameOverReason] = useState('');
  const [showHint, setShowHint] = useState(true);
  const [isNewBest, setIsNewBest] = useState(false);
  const [finalShotUri, setFinalShotUri] = useState<string | null>(null);
  const { bestScore, saveScore } = useGameHighScores(GAME_IDS.ENDLESS_RUNNER);

  const frameRef = useRef<number | undefined>(undefined);
  const gameShotRef = useRef<ViewShot | null>(null);
  const lastTimeRef = useRef<number>(0);
  const swipeConsumedRef = useRef(false);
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
      onPanResponderGrant: () => {
        swipeConsumedRef.current = false;
      },
      onPanResponderMove: (_, gestureState) => {
        const { dx } = gestureState;

        if (
          !swipeConsumedRef.current &&
          Math.abs(dx) > 12 &&
          runningRef.current &&
          !showHintRef.current &&
          !showGameOverRef.current
        ) {
          swipeConsumedRef.current = true;
          gameHaptics.laneChange();
          setEntities((prev) => {
            if (dx > 0 && prev.player.lane < ENDLESS_RUNNER.LANES - 1) {
              prev.player.lane++;
            } else if (dx < 0 && prev.player.lane > 0) {
              prev.player.lane--;
            }
            return { ...prev };
          });
        }
      },
      onPanResponderRelease: () => {
        swipeConsumedRef.current = false;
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

    if (lastTimeRef.current === 0) {
      lastTimeRef.current = time;
    }
    const delta = time - lastTimeRef.current;
    lastTimeRef.current = time;
    const deltaTime = delta / 1000;

    setEntities((prev) => {
      if (prev.game.gameOver) return prev;

      const game = prev.game;
      const obstacles = prev.obstacles;
      const player = prev.player;

      // Update distance and score
      game.distance += game.speed * deltaTime;
      const nextDistanceScore = Math.floor(game.distance * ENDLESS_RUNNER.DISTANCE_SCORE_RATE);
      const distanceGain = Math.max(0, nextDistanceScore - game.distanceScore);
      game.distanceScore = nextDistanceScore;
      game.score += distanceGain;

      // Increase speed over time
      game.speed = Math.min(
        ENDLESS_RUNNER.MAX_SPEED,
        ENDLESS_RUNNER.INITIAL_SPEED + game.distance * ENDLESS_RUNNER.SPEED_INCREMENT * 0.01
      );

      // Move obstacles down
      obstacles.items.forEach((obstacle) => {
        obstacle.y += game.speed * deltaTime * 2.6;
      });

      // Remove off-screen obstacles
      obstacles.items = obstacles.items.filter((o) => o.y < game.gridHeight + 2);

      // Spawn new obstacles
      if (Math.random() < ENDLESS_RUNNER.OBSTACLE_SPAWN_RATE) {
        const lane = Math.floor(Math.random() * ENDLESS_RUNNER.LANES);
        obstacles.items.push({
          lane,
          y: -2,
          type: 'obstacle',
        });
      }

      // Spawn collectibles
      if (Math.random() < ENDLESS_RUNNER.COLLECTIBLE_SPAWN_RATE) {
        const lane = Math.floor(Math.random() * ENDLESS_RUNNER.LANES);
        const hasObstacle = obstacles.items.some((o) => o.lane === lane && o.y < 2);
        if (!hasObstacle) {
          obstacles.items.push({
            lane,
            y: -2,
            type: 'collectible',
          });
        }
      }

      // Check collisions
      for (let i = obstacles.items.length - 1; i >= 0; i--) {
        const obstacle = obstacles.items[i];

        if (
          obstacle.lane === player.lane &&
          obstacle.y >= player.y - 1 &&
          obstacle.y <= player.y + 1
        ) {
          if (obstacle.type === 'obstacle') {
            game.gameOver = true;
            setRunning(false);
            handleGameOver(game.score, 'Hit obstacle');
            return { ...prev };
          } else if (obstacle.type === 'collectible') {
            gameHaptics.collectItem();
            game.bonusScore += ENDLESS_RUNNER.COLLECTIBLE_SCORE;
            game.score += ENDLESS_RUNNER.COLLECTIBLE_SCORE;
            obstacles.items.splice(i, 1);
          }
        }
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
      gameHaptics.hitObstacle();
    }
    setShowGameOver(true);
  };

  const handleRestart = () => {
    setShowGameOver(false);
    setGameOverReason('');
    setFinalShotUri(null);
    setEntities(resetEntities());
    setRunning(true);
    lastTimeRef.current = 0;
  };

  const handleHome = () => {
    router.back();
  };

  const handleStartGame = () => {
    setShowHint(false);
    setRunning(true);
    lastTimeRef.current = 0;
  };

  const handleTogglePause = () => {
    if (showHint || showGameOver) return;
    setRunning((prev) => !prev);
    lastTimeRef.current = 0;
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
    if (width >= 430) return 1.38;
    if (width >= 390) return 1.25;
    if (width >= 360) return 1.15;
    return 1.08;
  }, [width]);

  return (
    <SafeAreaView style={gameScreenStyles.container}>
      {/* Header */}
      <View style={gameScreenStyles.header}>
        <TouchableOpacity onPress={handleHome} style={gameScreenStyles.backButton}>
          <ASCIIText color="accent" size="sm">{'< BACK'}</ASCIIText>
        </TouchableOpacity>
        <ASCIIText color="secondary" size="lg" glow>ENDLESS RUN</ASCIIText>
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
            <RunnerRenderer
              playerLane={entities.player.lane}
              playerY={entities.player.y}
              obstacles={entities.obstacles.items}
            />
          </View>

          {/* Distance indicator */}
          <View style={styles.indicator}>
            <ASCIIText color="textDimmed" size="sm">
              DISTANCE: {Math.floor(entities.game.distance)}m
            </ASCIIText>
          </View>
        </View>
      </ViewShot>

      {/* Instructions */}
      <View style={gameScreenStyles.instructions}>
        <ASCIIText color="textDimmed" size="xs" center>
          {running ? 'SWIPE left/right to change lanes' : 'PAUSED - tap PLAY to resume'}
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
        title="ENDLESS RUN"
        demo={RUNNER_DEMO}
        hints={RUNNER_HINTS}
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
