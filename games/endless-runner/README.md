# Endless Runner Game Module

An infinite runner where players dodge obstacles and collect items across three lanes.

## Gameplay

- Player runs automatically, world scrolls toward them
- Swipe left/right to change lanes
- Avoid obstacles (#) - instant game over on collision
- Collect items (*) for bonus points
- Speed increases over time

## Files

### entities.ts

Defines the game state structure:

```typescript
interface Position {
  x: number;
  y: number;
}

interface Obstacle {
  lane: number;                    // 0, 1, or 2
  y: number;                       // Vertical position
  type: 'obstacle' | 'collectible';
}

interface RunnerEntities {
  player: {
    lane: number;       // Current lane (0-2)
    targetLane: number; // Lane moving toward
    y: number;          // Fixed vertical position
  };
  obstacles: {
    items: Obstacle[];
  };
  game: {
    score: number;
    distance: number;   // Total distance traveled
    speed: number;      // Current game speed
    gameOver: boolean;
    lastSpawnTime: number;
    gridWidth: number;  // 20
    gridHeight: number; // 25
    laneWidth: number;  // Calculated from grid
  };
}
```

**Exports:**
- `createInitialEntities()` - Creates fresh game state
- `resetEntities(entities)` - Resets existing game state
- `getLaneX(lane, laneWidth)` - Get X position for a lane

### systems.ts

Game logic systems:

- `HandleSwipe` - Processes horizontal swipes for lane changes
- `MovePlayer` - Moves player to target lane
- `UpdateObstacles` - Spawns, moves, and removes obstacles
- `CheckCollisions` - Detects obstacle/collectible collisions

**Events dispatched:**
- `game-over` - When player hits obstacle
- `collect` - When player collects item

### renderer.tsx

ASCII rendering component:

```typescript
<RunnerRenderer
  playerLane={entities.player.lane}
  playerY={entities.player.y}
  obstacles={entities.obstacles.items}
/>
```

Renders the game using ASCII characters:
- `@` - Player
- `#` - Obstacles
- `*` - Collectibles
- `·` - Lane markers
- `║` `═` - Border characters

## Constants

From `utils/constants.ts`:

```typescript
ENDLESS_RUNNER = {
  LANES: 3,
  INITIAL_SPEED: 5,
  MAX_SPEED: 15,
  SPEED_INCREMENT: 0.1,
  OBSTACLE_SPAWN_RATE: 0.02,    // 2% chance per frame
  COLLECTIBLE_SPAWN_RATE: 0.01, // 1% chance per frame
  COLLECTIBLE_SCORE: 50,
  DISTANCE_SCORE_RATE: 1,
}
```

## Controls

- **Swipe Right**: Move to the right lane (if not already at rightmost)
- **Swipe Left**: Move to the left lane (if not already at leftmost)

## Scoring

- Distance score: `floor(distance * 1)` - accumulates over time
- Collectible bonus: +50 points each
- Speed increases gradually based on distance traveled
