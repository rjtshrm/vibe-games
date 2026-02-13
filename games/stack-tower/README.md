# Stack Tower Game Module

A stacking game where players tap to drop blocks and build the tallest tower possible.

## Gameplay

- A block swings left and right at the top of the screen
- Tap to drop the block onto the stack
- The block is trimmed to match the overlap with the block below
- Perfect stacks (no trimming) earn bonus points
- Game ends when the block misses completely or becomes too small

## Files

### entities.ts

Defines the game state structure:

```typescript
interface Block {
  x: number;        // Horizontal position
  width: number;    // Block width (gets trimmed on imperfect drops)
  y: number;        // Vertical position (stack level)
  settled: boolean; // Whether block has been placed
}

interface MovingBlock extends Block {
  direction: 1 | -1; // Movement direction
  speed: number;     // Movement speed
}

interface StackTowerEntities {
  stack: { blocks: Block[] };
  movingBlock: { block: MovingBlock };
  game: {
    score: number;
    level: number;
    speed: number;
    gameOver: boolean;
    perfectStreak: number;
  };
}
```

**Exports:**
- `createInitialEntities()` - Creates fresh game state
- `resetEntities(entities)` - Resets existing game state

### systems.ts

Game logic systems:

- `MoveBlock` - Moves the block left/right, bounces off walls
- `HandleInput` - Processes tap input to drop blocks

**Events dispatched:**
- `game-over` - When player misses or block too small
- `perfect-stack` - When block lands perfectly aligned
- `block-placed` - After each successful block placement

### renderer.tsx

ASCII rendering component:

```typescript
<StackRenderer
  blocks={entities.stack.blocks}
  movingBlock={entities.movingBlock.block}
  level={entities.game.level}
/>
```

Renders the game using ASCII characters:
- `█` - Moving block
- `▓` - Settled blocks
- `║` `═` - Border characters

## Constants

From `utils/constants.ts`:

```typescript
STACK_TOWER = {
  INITIAL_BLOCK_WIDTH: 10,
  MIN_BLOCK_WIDTH: 2,
  INITIAL_SPEED: 3,
  MAX_SPEED: 12,
  SPEED_INCREMENT: 0.3,
  PERFECT_BONUS: 50,
  BLOCK_HEIGHT: 2,
}
```

## Scoring

- Base score: `blockWidth * 10` per drop
- Perfect bonus: `50 * perfectStreak` (cumulative)
- Speed increases by 0.3 per level up to max of 12
