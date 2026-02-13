import { FALLING_BLOCKS } from '../../utils/constants';
import {
  FallingBlocksEntities,
  isValidPosition,
  lockPiece,
  clearLines,
  spawnNewPiece,
  rotatePiece,
} from './entities';

interface TouchEvent {
  type: string;
  event?: {
    translationX?: number;
    translationY?: number;
    pageX?: number;
  };
}

// Handle input for movement and rotation
export function HandleInput(
  entities: FallingBlocksEntities,
  { touches, dispatch }: { touches: TouchEvent[]; dispatch: (event: any) => void }
) {
  if (entities.game.gameOver || !entities.currentPiece.piece) return entities;

  const piece = entities.currentPiece.piece;
  const board = entities.board.grid;

  for (const touch of touches) {
    if (touch.type === 'press') {
      // Tap to rotate
      const rotated = rotatePiece(piece);
      if (isValidPosition(board, rotated, piece.x, piece.y)) {
        piece.shape = rotated;
        dispatch({ type: 'rotate' });
      }
    } else if (touch.type === 'swipe' || touch.type === 'end') {
      const { translationX = 0, translationY = 0 } = touch.event || {};

      if (Math.abs(translationY) > Math.abs(translationX) && translationY > 50) {
        // Swipe down - hard drop
        while (isValidPosition(board, piece.shape, piece.x, piece.y + 1)) {
          piece.y++;
        }
        // Lock immediately
        lockPiece(board, piece);

        // Clear lines
        const lines = clearLines(board);
        if (lines > 0) {
          entities.game.lines += lines;
          const lineScore = lines * FALLING_BLOCKS.LINE_CLEAR_SCORE;
          const comboBonus = lines >= 4 ? FALLING_BLOCKS.COMBO_MULTIPLIER : 1;
          entities.game.score += lineScore * comboBonus * entities.game.level;
          dispatch({ type: 'lines-cleared', lines, score: entities.game.score });

          // Level up every 10 lines
          entities.game.level = Math.floor(entities.game.lines / 10) + 1;
          entities.game.speed = Math.max(
            FALLING_BLOCKS.MIN_SPEED,
            FALLING_BLOCKS.INITIAL_SPEED - (entities.game.level - 1) * FALLING_BLOCKS.SPEED_DECREMENT
          );
        }

        // Spawn new piece
        if (!spawnNewPiece(entities)) {
          entities.game.gameOver = true;
          dispatch({ type: 'game-over', score: entities.game.score });
        }
        dispatch({ type: 'piece-locked' });
      } else if (Math.abs(translationX) > 20) {
        // Horizontal swipe - move left/right
        const direction = translationX > 0 ? 1 : -1;
        if (isValidPosition(board, piece.shape, piece.x + direction, piece.y)) {
          piece.x += direction;
        }
      }
    }
  }

  return entities;
}

// Auto-drop pieces
export function DropPiece(
  entities: FallingBlocksEntities,
  { time, dispatch }: { time: { current: number }; dispatch: (event: any) => void }
) {
  if (entities.game.gameOver || !entities.currentPiece.piece) return entities;

  const game = entities.game;
  const piece = entities.currentPiece.piece;
  const board = entities.board.grid;

  // Check if it's time to drop
  if (time.current - game.lastDropTime < game.speed) {
    return entities;
  }

  game.lastDropTime = time.current;

  // Try to move down
  if (isValidPosition(board, piece.shape, piece.x, piece.y + 1)) {
    piece.y++;
  } else {
    // Lock piece
    lockPiece(board, piece);

    // Clear lines
    const lines = clearLines(board);
    if (lines > 0) {
      game.lines += lines;
      const lineScore = lines * FALLING_BLOCKS.LINE_CLEAR_SCORE;
      const comboBonus = lines >= 4 ? FALLING_BLOCKS.COMBO_MULTIPLIER : 1;
      game.score += lineScore * comboBonus * game.level;
      dispatch({ type: 'lines-cleared', lines, score: game.score });

      // Level up every 10 lines
      game.level = Math.floor(game.lines / 10) + 1;
      game.speed = Math.max(
        FALLING_BLOCKS.MIN_SPEED,
        FALLING_BLOCKS.INITIAL_SPEED - (game.level - 1) * FALLING_BLOCKS.SPEED_DECREMENT
      );
    }

    // Spawn new piece
    if (!spawnNewPiece(entities)) {
      game.gameOver = true;
      dispatch({ type: 'game-over', score: game.score });
    }
  }

  return entities;
}

export const systems = [HandleInput, DropPiece];
