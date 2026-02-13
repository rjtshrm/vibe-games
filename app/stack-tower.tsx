import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  TouchableWithoutFeedback,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import ViewShot from 'react-native-view-shot';
import { ASCIIText, ScoreBoard, GameOver, GameHint } from '../components';
import { StackRenderer } from '../games/stack-tower/renderer';
import { GAME_IDS, STACK_TOWER } from '../utils/constants';
import { gameScreenStyles } from '../utils/gameStyles';
import { useGameHighScores } from '../hooks/useHighScores';
import { gameHaptics } from '../utils/sounds';
import { saveScreenshotToLibrary, shareScreenshot, ShareTarget } from '../utils/share';

interface StackBlock {
  x: number;
  y: number;
  width: number;
  settled: boolean;
}

interface StackState {
  blocks: StackBlock[];
  moving: StackBlock & { direction: 1 | -1 };
  score: number;
  level: number;
  speed: number;
  perfectStreak: number;
  gameOver: boolean;
}

const STACK_TOWER_DEMO = [
  '╭──────────────╮',
  '│ ██████  ->   │',
  '│    TAP DROP  │',
  '│ ▓▓▓▓▓▓▓▓▓▓▓▓ │',
  '╰──────────────╯',
];

const STACK_TOWER_HINTS = [
  { text: '80s ARCADE MODE: TAP to lock bar', color: 'primary' },
  { text: 'Near-perfect drops auto-snap', color: 'accent' },
  { text: 'Perfect chains = huge bonus', color: 'warning', glow: true },
  { text: 'No overlap ends the run', color: 'secondary' },
  { text: 'Build as high as possible', color: 'textDimmed' },
];

const GRID_WIDTH = STACK_TOWER.GAME_WIDTH;
const SNAP_TOLERANCE = 1;

function createInitialState(): StackState {
  const initialWidth = STACK_TOWER.INITIAL_BLOCK_WIDTH;
  const startX = Math.floor((GRID_WIDTH - initialWidth) / 2);

  return {
    blocks: [
      {
        x: startX,
        y: 0,
        width: initialWidth,
        settled: true,
      },
    ],
    moving: {
      x: 0,
      y: 1,
      width: initialWidth,
      settled: false,
      direction: 1,
    },
    score: 0,
    level: 1,
    speed: STACK_TOWER.INITIAL_SPEED,
    perfectStreak: 0,
    gameOver: false,
  };
}

function moveOneCell(state: StackState): StackState {
  if (state.gameOver) return state;

  let x = state.moving.x + state.moving.direction;
  let direction = state.moving.direction;

  if (x <= 0) {
    x = 0;
    direction = 1;
  } else if (x + state.moving.width >= GRID_WIDTH) {
    x = GRID_WIDTH - state.moving.width;
    direction = -1;
  }

  return {
    ...state,
    moving: {
      ...state.moving,
      x,
      direction,
    },
  };
}

function dropMovingBlock(state: StackState): { next: StackState; gameOverReason?: string; wasPerfect: boolean } {
  if (state.gameOver) return { next: state, wasPerfect: false };

  const top = state.blocks[state.blocks.length - 1];
  const movingStart = state.moving.x;
  const movingEnd = movingStart + state.moving.width;
  const topStart = top.x;
  const topEnd = top.x + top.width;

  const overlapStart = Math.max(movingStart, topStart);
  const overlapEnd = Math.min(movingEnd, topEnd);
  let overlapWidth = overlapEnd - overlapStart;

  if (overlapWidth <= 0) {
    return {
      next: {
        ...state,
        gameOver: true,
      },
      gameOverReason: 'No overlap with top bar',
      wasPerfect: false,
    };
  }

  const nearPerfect =
    Math.abs(movingStart - topStart) <= SNAP_TOLERANCE && state.moving.width === top.width;
  const perfect = nearPerfect || (movingStart === topStart && state.moving.width === top.width);

  if (nearPerfect) {
    overlapWidth = state.moving.width;
  }

  const nextX = perfect ? topStart : overlapStart;
  const newBlock: StackBlock = {
    x: nextX,
    y: state.blocks.length,
    width: overlapWidth,
    settled: true,
  };

  const nextLevel = state.level + 1;
  const nextSpeed = Math.min(
    STACK_TOWER.MAX_SPEED,
    STACK_TOWER.INITIAL_SPEED + nextLevel * STACK_TOWER.SPEED_INCREMENT
  );

  const perfectStreak = perfect ? state.perfectStreak + 1 : 0;
  const bonus = perfect ? perfectStreak * STACK_TOWER.PERFECT_BONUS : 0;
  const nextScore = state.score + overlapWidth * 10 + bonus;

  const nextState: StackState = {
    ...state,
    blocks: [...state.blocks, newBlock],
    moving: {
      ...state.moving,
      x: state.moving.direction === 1 ? 0 : GRID_WIDTH - overlapWidth,
      y: newBlock.y + 1,
      width: overlapWidth,
      settled: false,
    },
    level: nextLevel,
    speed: nextSpeed,
    score: nextScore,
    perfectStreak,
  };

  return { next: nextState, wasPerfect: perfect };
}

export default function StackTowerScreen() {
  const { width } = useWindowDimensions();
  const [state, setState] = useState<StackState>(() => createInitialState());
  const [running, setRunning] = useState(false);
  const [showGameOver, setShowGameOver] = useState(false);
  const [gameOverReason, setGameOverReason] = useState('');
  const [showHint, setShowHint] = useState(true);
  const [isNewBest, setIsNewBest] = useState(false);
  const [finalShotUri, setFinalShotUri] = useState<string | null>(null);
  const { bestScore, saveScore } = useGameHighScores(GAME_IDS.STACK_TOWER);

  const tickCarryRef = useRef(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const gameShotRef = useRef<ViewShot | null>(null);

  const captureFinalScreenshot = useCallback(async () => {
    try {
      const uri = await gameShotRef.current?.capture?.();
      setFinalShotUri(uri ?? null);
    } catch {
      setFinalShotUri(null);
    }
  }, []);

  const handleGameOver = useCallback(async (score: number, reason: string) => {
    await captureFinalScreenshot();
    const newBest = await saveScore(score);
    setIsNewBest(newBest);
    setGameOverReason(reason);
    if (newBest) {
      gameHaptics.newHighScore();
    } else {
      gameHaptics.stackMiss();
    }
    setShowGameOver(true);
  }, [captureFinalScreenshot, saveScore]);

  useEffect(() => {
    if (!running || showHint || showGameOver) {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      return;
    }

    intervalRef.current = setInterval(() => {
      setState((prev) => {
        if (prev.gameOver) return prev;

        let carry = tickCarryRef.current + prev.speed * 0.055;
        const steps = Math.floor(carry);
        tickCarryRef.current = carry - steps;

        if (steps <= 0) return prev;

        let next = prev;
        for (let i = 0; i < steps; i++) {
          next = moveOneCell(next);
        }

        return next;
      });
    }, 40);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [running, showHint, showGameOver]);

  const handleTap = useCallback(() => {
    if (!running || showHint || showGameOver) return;

    gameHaptics.blockDrop();

    let shouldGameOver = false;
    let gameOverScore = 0;
    let reason = '';

    setState((prev) => {
      const { next, gameOverReason: dropReason, wasPerfect } = dropMovingBlock(prev);

      if (wasPerfect) {
        gameHaptics.perfectStack();
      }

      if (next.gameOver) {
        shouldGameOver = true;
        gameOverScore = next.score;
        reason = dropReason ?? 'Run ended';
      }

      return next;
    });

    if (shouldGameOver) {
      setRunning(false);
      handleGameOver(gameOverScore, reason);
    }
  }, [running, showHint, showGameOver, handleGameOver]);

  const handleRestart = useCallback(() => {
    tickCarryRef.current = 0;
    setShowGameOver(false);
    setGameOverReason('');
    setFinalShotUri(null);
    setState(createInitialState());
    setRunning(true);
  }, []);

  const handleHome = useCallback(() => {
    router.back();
  }, []);

  const handleStartGame = useCallback(() => {
    tickCarryRef.current = 0;
    setShowHint(false);
    setRunning(true);
  }, []);

  const handleTogglePause = useCallback(() => {
    if (showHint || showGameOver) return;
    setRunning((prev) => !prev);
  }, [showHint, showGameOver]);

  const handleSaveScreenshot = useCallback(async () => {
    if (!finalShotUri) return;
    await saveScreenshotToLibrary(finalShotUri);
  }, [finalShotUri]);

  const handleShareScreenshot = useCallback(async (target: ShareTarget) => {
    if (!finalShotUri) return;
    await shareScreenshot(finalShotUri, target);
  }, [finalShotUri]);

  const rendererScale = useMemo(() => {
    if (width >= 430) return 1.34;
    if (width >= 390) return 1.22;
    if (width >= 360) return 1.12;
    return 1.02;
  }, [width]);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.headerBand}>
        <TouchableOpacity onPress={handleHome} style={gameScreenStyles.backButton}>
          <ASCIIText color="accent" size="sm">{'< BACK'}</ASCIIText>
        </TouchableOpacity>
        <View style={styles.headerTitleWrap}>
          <ASCIIText color="secondary" size="lg" glow>NEON STACK</ASCIIText>
          <ASCIIText color="accent" size="xs" center>ARCADE // 1987</ASCIIText>
        </View>
        <TouchableOpacity onPress={handleTogglePause} style={gameScreenStyles.pauseButton}>
          <ASCIIText color="warning" size="sm">
            {showHint ? '' : running ? 'PAUSE' : 'PLAY'}
          </ASCIIText>
        </TouchableOpacity>
      </View>

      <ScoreBoard score={state.score} bestScore={bestScore} label="POINTS" />

      <ViewShot
        ref={gameShotRef}
        style={gameScreenStyles.gameShot}
        options={{ format: 'jpg', quality: 0.9 }}
      >
        <TouchableWithoutFeedback onPress={handleTap}>
          <View style={[gameScreenStyles.gameArea, styles.gameArea]}>
            <ASCIIText color="dimmed" size="xs" style={styles.scanline}>▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀</ASCIIText>
            <View style={[gameScreenStyles.rendererWrap, { transform: [{ scale: rendererScale }] }]}> 
              <StackRenderer
                blocks={state.blocks}
                movingBlock={state.moving}
                level={state.level}
              />
            </View>
            <ASCIIText color="dimmed" size="xs" style={styles.scanline}>▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄</ASCIIText>

            <View style={styles.levelIndicator}>
              <ASCIIText color="textDimmed" size="sm">LEVEL {state.level}</ASCIIText>
              <ASCIIText color="warning" size="sm" glow={state.perfectStreak > 0}>
                {state.perfectStreak > 0 ? `PERFECT CHAIN x${state.perfectStreak}` : 'LOCK THE RHYTHM'}
              </ASCIIText>
            </View>
          </View>
        </TouchableWithoutFeedback>
      </ViewShot>

      <View style={gameScreenStyles.instructions}>
        <ASCIIText color="textDimmed" size="xs" center>
          {running ? 'TAP ANYWHERE TO DROP BAR' : 'PAUSED - TAP PLAY TO RESUME'}
        </ASCIIText>
      </View>

      <GameOver
        visible={showGameOver}
        score={state.score}
        bestScore={Math.max(bestScore, state.score)}
        isNewBest={isNewBest}
        gameOverReason={gameOverReason}
        screenshotUri={finalShotUri}
        onSaveScreenshot={handleSaveScreenshot}
        onShareScreenshot={handleShareScreenshot}
        onRestart={handleRestart}
        onHome={handleHome}
      />

      <GameHint
        visible={showHint}
        title="NEON STACK // 1987"
        demo={STACK_TOWER_DEMO}
        hints={STACK_TOWER_HINTS}
        onStart={handleStartGame}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#050509',
  },
  headerBand: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: '#1b1230',
  },
  headerTitleWrap: {
    alignItems: 'center',
  },
  gameArea: {
    backgroundColor: '#07070d',
  },
  scanline: {
    opacity: 0.45,
  },
  levelIndicator: {
    marginTop: 10,
    alignItems: 'center',
    gap: 2,
  },
});
