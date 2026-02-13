import { FALLING_BLOCKS } from '../../utils/constants';

const BOARD_WIDTH = FALLING_BLOCKS.BOARD_WIDTH;
const BOARD_HEIGHT = FALLING_BLOCKS.BOARD_HEIGHT;

// Tetromino shapes (I, O, T, S, Z, J, L)
export const TETROMINOES = {
  I: {
    shape: [
      [0, 0, 0, 0],
      [1, 1, 1, 1],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
    ],
    color: 'accent',
  },
  O: {
    shape: [
      [1, 1],
      [1, 1],
    ],
    color: 'warning',
  },
  T: {
    shape: [
      [0, 1, 0],
      [1, 1, 1],
      [0, 0, 0],
    ],
    color: 'secondary',
  },
  S: {
    shape: [
      [0, 1, 1],
      [1, 1, 0],
      [0, 0, 0],
    ],
    color: 'primary',
  },
  Z: {
    shape: [
      [1, 1, 0],
      [0, 1, 1],
      [0, 0, 0],
    ],
    color: 'secondary',
  },
  J: {
    shape: [
      [1, 0, 0],
      [1, 1, 1],
      [0, 0, 0],
    ],
    color: 'accent',
  },
  L: {
    shape: [
      [0, 0, 1],
      [1, 1, 1],
      [0, 0, 0],
    ],
    color: 'warning',
  },
} as const;

export type TetrominoType = keyof typeof TETROMINOES;

export interface Piece {
  type: TetrominoType;
  shape: number[][];
  x: number;
  y: number;
  color: string;
}

export type Board = (string | null)[][];

export interface FallingBlocksEntities {
  board: {
    grid: Board;
    renderer: any;
  };
  currentPiece: {
    piece: Piece | null;
    renderer: any;
  };
  nextPiece: {
    type: TetrominoType;
    renderer: any;
  };
  game: {
    score: number;
    level: number;
    lines: number;
    speed: number;
    gameOver: boolean;
    lastDropTime: number;
    boardWidth: number;
    boardHeight: number;
  };
}

function createEmptyBoard(): Board {
  return Array(BOARD_HEIGHT)
    .fill(null)
    .map(() => Array(BOARD_WIDTH).fill(null));
}

function getRandomTetromino(): TetrominoType {
  const types = Object.keys(TETROMINOES) as TetrominoType[];
  return types[Math.floor(Math.random() * types.length)];
}

export function createPiece(type: TetrominoType): Piece {
  const tetromino = TETROMINOES[type];
  return {
    type,
    shape: tetromino.shape.map((row) => [...row]),
    x: Math.floor((BOARD_WIDTH - tetromino.shape[0].length) / 2),
    y: 0,
    color: tetromino.color,
  };
}

export function createInitialEntities(): FallingBlocksEntities {
  const firstType = getRandomTetromino();
  const nextType = getRandomTetromino();

  return {
    board: {
      grid: createEmptyBoard(),
      renderer: null,
    },
    currentPiece: {
      piece: createPiece(firstType),
      renderer: null,
    },
    nextPiece: {
      type: nextType,
      renderer: null,
    },
    game: {
      score: 0,
      level: 1,
      lines: 0,
      speed: FALLING_BLOCKS.INITIAL_SPEED,
      gameOver: false,
      lastDropTime: 0,
      boardWidth: BOARD_WIDTH,
      boardHeight: BOARD_HEIGHT,
    },
  };
}

export function resetEntities(): FallingBlocksEntities {
  return createInitialEntities();
}

export function rotatePiece(piece: Piece): number[][] {
  const n = piece.shape.length;
  const rotated = Array(n)
    .fill(null)
    .map(() => Array(n).fill(0));

  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      rotated[x][n - 1 - y] = piece.shape[y][x];
    }
  }

  return rotated;
}

export function isValidPosition(
  board: Board,
  shape: number[][],
  x: number,
  y: number
): boolean {
  for (let py = 0; py < shape.length; py++) {
    for (let px = 0; px < shape[py].length; px++) {
      if (shape[py][px]) {
        const newX = x + px;
        const newY = y + py;

        // Check bounds
        if (newX < 0 || newX >= BOARD_WIDTH || newY >= BOARD_HEIGHT) {
          return false;
        }

        // Check collision with board (only if within visible area)
        if (newY >= 0 && board[newY][newX] !== null) {
          return false;
        }
      }
    }
  }
  return true;
}

export function lockPiece(board: Board, piece: Piece): void {
  for (let py = 0; py < piece.shape.length; py++) {
    for (let px = 0; px < piece.shape[py].length; px++) {
      if (piece.shape[py][px]) {
        const x = piece.x + px;
        const y = piece.y + py;
        if (y >= 0 && y < BOARD_HEIGHT && x >= 0 && x < BOARD_WIDTH) {
          board[y][x] = piece.color;
        }
      }
    }
  }
}

export function clearLines(board: Board): number {
  let linesCleared = 0;

  for (let y = BOARD_HEIGHT - 1; y >= 0; y--) {
    if (board[y].every((cell) => cell !== null)) {
      // Remove line
      board.splice(y, 1);
      // Add empty line at top
      board.unshift(Array(BOARD_WIDTH).fill(null));
      linesCleared++;
      y++; // Check same row again
    }
  }

  return linesCleared;
}

export function spawnNewPiece(entities: FallingBlocksEntities): boolean {
  const nextType = entities.nextPiece.type;
  const newPiece = createPiece(nextType);

  // Check if spawn position is valid
  if (!isValidPosition(entities.board.grid, newPiece.shape, newPiece.x, newPiece.y)) {
    return false; // Game over
  }

  entities.currentPiece.piece = newPiece;
  entities.nextPiece.type = getRandomTetromino();
  return true;
}
