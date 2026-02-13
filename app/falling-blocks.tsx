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
import { BlocksRenderer } from '../games/falling-blocks/renderer';
import {
  createInitialEntities,
  resetEntities,
  FallingBlocksEntities,
  isValidPosition,
  lockPiece,
  clearLines,
  spawnNewPiece,
  rotatePiece,
} from '../games/falling-blocks/entities';
import { COLORS, GAME_IDS, FALLING_BLOCKS } from '../utils/constants';
import { gameScreenStyles } from '../utils/gameStyles';
import { useGameHighScores } from '../hooks/useHighScores';
import { gameHaptics } from '../utils/sounds';
import { saveScreenshotToLibrary, shareScreenshot, ShareTarget } from '../utils/share';

const BLOCKS_DEMO = [
  '    ▓▓',
  '  ▓▓▓▓  <-- TAP: Rotate',
  '    ||',
  '    vv',
  '▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓',
];

const BLOCKS_HINTS = [
  { text: 'TAP to rotate piece', color: 'primary' },
  { text: 'SWIPE LEFT/RIGHT to move', color: 'primary' },
  { text: 'SWIPE DOWN to drop fast', color: 'warning', glow: true },
  { text: 'Clear lines for points!', color: 'accent' },
  { text: '4 lines = TETRIS (2x pts)', color: 'secondary' },
];

export default function FallingBlocksScreen() {
  const { width } = useWindowDimensions();
  const [entities, setEntities] = useState<FallingBlocksEntities>(() => createInitialEntities());
  const [running, setRunning] = useState(false);
  const [showGameOver, setShowGameOver] = useState(false);
  const [gameOverReason, setGameOverReason] = useState('');
  const [showHint, setShowHint] = useState(true);
  const [isNewBest, setIsNewBest] = useState(false);
  const [finalShotUri, setFinalShotUri] = useState<string | null>(null);
  const { bestScore, saveScore } = useGameHighScores(GAME_IDS.FALLING_BLOCKS);

  const frameRef = useRef<number | undefined>(undefined);
  const gameShotRef = useRef<ViewShot | null>(null);
  const lastDropTimeRef = useRef<number>(0);
  const runningRef = useRef(false);
  const showHintRef = useRef(true);
  const showGameOverRef = useRef(false);

  useEffect(() => {
    runningRef.current = running;
    showHintRef.current = showHint;
    showGameOverRef.current = showGameOver;
  }, [running, showHint, showGameOver]);

  // Pan responder for swipe/tap detection
  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderRelease: (_, gestureState) => {
        if (!runningRef.current || showHintRef.current || showGameOverRef.current) return;
        const { dx, dy } = gestureState;

        // Tap to rotate (small movement)
        if (Math.abs(dx) < 15 && Math.abs(dy) < 15) {
          gameHaptics.selection();
          setEntities((prev) => {
            if (!prev.currentPiece.piece || prev.game.gameOver) return prev;

            const piece = prev.currentPiece.piece;
            const rotated = rotatePiece(piece);

            if (isValidPosition(prev.board.grid, rotated, piece.x, piece.y)) {
              piece.shape = rotated;
            }

            return { ...prev };
          });
          return;
        }

        // Swipe down - hard drop
        if (dy > 50 && Math.abs(dy) > Math.abs(dx)) {
          gameHaptics.pieceLock();
          setEntities((prev) => {
            if (!prev.currentPiece.piece || prev.game.gameOver) return prev;

            const piece = prev.currentPiece.piece;
            const board = prev.board.grid;

            // Drop to bottom
            while (isValidPosition(board, piece.shape, piece.x, piece.y + 1)) {
              piece.y++;
            }

            // Lock piece
            lockPiece(board, piece);

            // Clear lines
            const lines = clearLines(board);
            if (lines > 0) {
              if (lines >= 4) {
                gameHaptics.tetris();
              } else {
                gameHaptics.lineClear();
              }

              prev.game.lines += lines;
              const lineScore = lines * FALLING_BLOCKS.LINE_CLEAR_SCORE;
              const comboBonus = lines >= 4 ? FALLING_BLOCKS.COMBO_MULTIPLIER : 1;
              prev.game.score += lineScore * comboBonus * prev.game.level;

              prev.game.level = Math.floor(prev.game.lines / 10) + 1;
              prev.game.speed = Math.max(
                FALLING_BLOCKS.MIN_SPEED,
                FALLING_BLOCKS.INITIAL_SPEED - (prev.game.level - 1) * FALLING_BLOCKS.SPEED_DECREMENT
              );
            }

            // Spawn new piece
            if (!spawnNewPiece(prev)) {
              prev.game.gameOver = true;
              setRunning(false);
              handleGameOver(prev.game.score, 'No space for next piece');
            }

            return { ...prev };
          });
          return;
        }

        // Horizontal swipe - move piece
        if (Math.abs(dx) > 20) {
          const direction = dx > 0 ? 1 : -1;
          setEntities((prev) => {
            if (!prev.currentPiece.piece || prev.game.gameOver) return prev;

            const piece = prev.currentPiece.piece;
            if (isValidPosition(prev.board.grid, piece.shape, piece.x + direction, piece.y)) {
              piece.x += direction;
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
      if (prev.game.gameOver || !prev.currentPiece.piece) return prev;

      const game = prev.game;
      const piece = prev.currentPiece.piece;
      const board = prev.board.grid;

      // Check if it's time to drop
      if (time - lastDropTimeRef.current < game.speed) {
        frameRef.current = requestAnimationFrame(gameLoop);
        return prev;
      }

      lastDropTimeRef.current = time;

      // Try to move down
      if (isValidPosition(board, piece.shape, piece.x, piece.y + 1)) {
        piece.y++;
      } else {
        // Lock piece
        lockPiece(board, piece);
        gameHaptics.pieceLock();

        // Clear lines
        const lines = clearLines(board);
        if (lines > 0) {
          if (lines >= 4) {
            gameHaptics.tetris();
          } else {
            gameHaptics.lineClear();
          }

          game.lines += lines;
          const lineScore = lines * FALLING_BLOCKS.LINE_CLEAR_SCORE;
          const comboBonus = lines >= 4 ? FALLING_BLOCKS.COMBO_MULTIPLIER : 1;
          game.score += lineScore * comboBonus * game.level;

          game.level = Math.floor(game.lines / 10) + 1;
          game.speed = Math.max(
            FALLING_BLOCKS.MIN_SPEED,
            FALLING_BLOCKS.INITIAL_SPEED - (game.level - 1) * FALLING_BLOCKS.SPEED_DECREMENT
          );
        }

        // Spawn new piece
        if (!spawnNewPiece(prev)) {
          game.gameOver = true;
          setRunning(false);
          handleGameOver(game.score, 'No space for next piece');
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
      gameHaptics.gameOver();
    }
    setShowGameOver(true);
  };

  const handleRestart = () => {
    setShowGameOver(false);
    setGameOverReason('');
    setFinalShotUri(null);
    setEntities(resetEntities());
    setRunning(true);
    lastDropTimeRef.current = 0;
  };

  const handleStartGame = () => {
    setShowHint(false);
    setRunning(true);
    lastDropTimeRef.current = 0;
  };

  const handleTogglePause = () => {
    if (showHint || showGameOver) return;
    setRunning((prev) => !prev);
    lastDropTimeRef.current = 0;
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
    if (width >= 430) return 1.23;
    if (width >= 390) return 1.16;
    if (width >= 360) return 1.08;
    return 1.03;
  }, [width]);

  const handleHome = () => {
    router.back();
  };

  return (
    <SafeAreaView style={gameScreenStyles.container}>
      {/* Header */}
      <View style={gameScreenStyles.header}>
        <TouchableOpacity onPress={handleHome} style={gameScreenStyles.backButton}>
          <ASCIIText color="accent" size="sm">{'< BACK'}</ASCIIText>
        </TouchableOpacity>
        <ASCIIText color="secondary" size="lg" glow>FALLING BLOCKS</ASCIIText>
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
            <BlocksRenderer
              board={entities.board.grid}
              currentPiece={entities.currentPiece.piece}
              nextPiece={entities.nextPiece.type}
              level={entities.game.level}
              lines={entities.game.lines}
            />
          </View>
        </View>
      </ViewShot>

      {/* Instructions */}
      <View style={[gameScreenStyles.instructions, styles.instructions]}>
        <ASCIIText color="textDimmed" size="xs" center>
          {running
            ? 'TAP to rotate | SWIPE left/right to move | SWIPE DOWN to drop'
            : 'PAUSED - tap PLAY to resume'}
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
        title="FALLING BLOCKS"
        demo={BLOCKS_DEMO}
        hints={BLOCKS_HINTS}
        onStart={handleStartGame}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  instructions: {
    paddingHorizontal: 20,
  },
});
