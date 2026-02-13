# Falling Blocks Game Module

A Tetris-style puzzle game where players arrange falling tetrominoes to clear lines.

## Gameplay

- Tetrominoes fall from the top of the board
- Tap to rotate the current piece
- Swipe left/right to move the piece horizontally
- Swipe down for instant hard drop
- Clear lines by filling them completely
- Game ends when pieces stack to the top

## Files

### entities.ts

Defines the game state and tetromino shapes:

```typescript
// 7 Standard Tetrominoes
const TETROMINOES = {
  I: { shape: [[...], [...], ...], color: 'accent' },
  O: { shape: [[...], [...]], color: 'warning' },
  T: { shape: [[...], [...], [...]], color: 'secondary' },
  S: { shape: [[...], [...], [...]], color: 'primary' },
  Z: { shape: [[...], [...], [...]], color: 'secondary' },
  J: { shape: [[...], [...], [...]], color: 'accent' },
  L: { shape: [[...], [...], [...]], color: 'warning' },
};

type TetrominoType = 'I' | 'O' | 'T' | 'S' | 'Z' | 'J' | 'L';

interface Piece {
  type: TetrominoType;
  shape: number[][];  // 2D array of 0s and 1s
  x: number;          // Board position
  y: number;
  color: string;
}

type Board = (string | null)[][]; // 10x20 grid, null = empty

interface FallingBlocksEntities {
  board: { grid: Board };
  currentPiece: { piece: Piece | null };
  nextPiece: { type: TetrominoType };
  game: {
    score: number;
    level: number;
    lines: number;      // Total lines cleared
    speed: number;      // Ms between drops
    gameOver: boolean;
    lastDropTime: number;
    boardWidth: number;  // 10
    boardHeight: number; // 20
  };
}
```

**Exports:**
- `createInitialEntities()` - Creates fresh game state
- `resetEntities(entities)` - Resets existing game state
- `createPiece(type)` - Creates a new piece at spawn position
- `rotatePiece(piece)` - Returns rotated shape (clockwise)
- `isValidPosition(board, shape, x, y)` - Collision detection
- `lockPiece(board, piece)` - Locks piece into board
- `clearLines(board)` - Clears full lines, returns count
- `spawnNewPiece(entities)` - Spawns next piece, returns false if blocked

### systems.ts

Game logic systems:

- `HandleInput` - Processes tap (rotate), swipe (move/drop)
- `DropPiece` - Auto-drops piece based on speed timer

**Events dispatched:**
- `game-over` - When new piece can't spawn
- `lines-cleared` - When lines are cleared
- `rotate` - When piece is rotated
- `piece-locked` - When piece locks into place

### renderer.tsx

ASCII rendering component:

```typescript
<BlocksRenderer
  board={entities.board.grid}
  currentPiece={entities.currentPiece.piece}
  nextPiece={entities.nextPiece.type}
  level={entities.game.level}
  lines={entities.game.lines}
/>
```

Renders the game using ASCII characters:
- `▓▓` - Filled cells (2 chars wide for square appearance)
- `░░` - Preview piece cells
- `  ` - Empty cells
- Side panel shows next piece, level, and lines

## Constants

From `utils/constants.ts`:

```typescript
FALLING_BLOCKS = {
  INITIAL_SPEED: 1000,    // 1 second per drop
  MIN_SPEED: 100,         // Fastest speed
  SPEED_DECREMENT: 50,    // Speed decrease per level
  LINE_CLEAR_SCORE: 100,
  COMBO_MULTIPLIER: 2,    // Bonus for 4 lines (Tetris)
  BOARD_WIDTH: 10,
  BOARD_HEIGHT: 20,
}
```

## Controls

- **Tap**: Rotate piece clockwise
- **Swipe Left**: Move piece left
- **Swipe Right**: Move piece right
- **Swipe Down**: Hard drop (instant placement)

## Scoring

- Single line: 100 × level
- Double: 200 × level
- Triple: 300 × level
- Tetris (4 lines): 800 × level (2x multiplier)

Level increases every 10 lines cleared.

## Rotation System

Uses simple clockwise rotation:
```
Original:    Rotated:
. X .        . X .
X X X   →    X X .
. . .        . X .
```

Wall kicks are not implemented - rotation fails if the resulting position is invalid.
