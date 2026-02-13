# Snake Game Module

Classic snake game where players control a growing snake to eat food while avoiding walls and self-collision.

## Gameplay

- Snake continuously moves in the current direction
- Swipe to change the snake's direction
- Eat food (✦) to grow longer and score points
- Avoid hitting walls or your own body
- Snake speeds up as it grows

## Files

### entities.ts

Defines the game state structure:

```typescript
type Direction = 'up' | 'down' | 'left' | 'right';

interface Position {
  x: number;
  y: number;
}

interface SnakeEntities {
  snake: {
    body: Position[];      // Array of segments, head is index 0
    direction: Direction;  // Current movement direction
    nextDirection: Direction; // Queued direction change
  };
  food: {
    position: Position;
  };
  game: {
    score: number;
    speed: number;         // Milliseconds between moves
    gameOver: boolean;
    lastMoveTime: number;
    gridWidth: number;     // 20
    gridHeight: number;    // 20
  };
}
```

**Exports:**
- `createInitialEntities()` - Creates fresh game state
- `resetEntities(entities)` - Resets existing game state
- `spawnFood(entities)` - Spawns food at random position

### systems.ts

Game logic systems:

- `HandleSwipe` - Processes swipe input to change direction
- `MoveSnake` - Moves snake, checks collisions, handles food eating

**Events dispatched:**
- `game-over` - When snake hits wall or itself
- `eat-food` - When snake eats food

### renderer.tsx

ASCII rendering component:

```typescript
<SnakeRenderer
  body={entities.snake.body}
  foodPosition={entities.food.position}
/>
```

Renders the game using ASCII characters:
- `◉` - Snake head
- `○` - Snake body segments
- `✦` - Food
- `║` `═` - Border characters

## Constants

From `utils/constants.ts`:

```typescript
SNAKE = {
  INITIAL_LENGTH: 3,
  INITIAL_SPEED: 150,    // ms between moves
  MIN_SPEED: 50,         // fastest speed
  SPEED_DECREMENT: 5,    // speed decrease per food
  FOOD_SCORE: 10,
}
```

## Controls

- **Swipe Up**: Move up (unless currently moving down)
- **Swipe Down**: Move down (unless currently moving up)
- **Swipe Left**: Move left (unless currently moving right)
- **Swipe Right**: Move right (unless currently moving left)

Direction changes are queued and applied on the next move tick to prevent 180-degree turns.

## Scoring

- 10 points per food eaten
- Speed increases by 5ms per food (faster = harder)
- Final score = total food eaten × 10
