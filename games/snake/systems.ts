import { SNAKE } from '../../utils/constants';
import { SnakeEntities, Direction, Position, spawnFood } from './entities';

interface SwipeEvent {
  type: string;
  event?: {
    translationX?: number;
    translationY?: number;
  };
}

const OPPOSITE_DIRECTIONS: Record<Direction, Direction> = {
  up: 'down',
  down: 'up',
  left: 'right',
  right: 'left',
};

// Handle swipe input to change direction
export function HandleSwipe(
  entities: SnakeEntities,
  { touches }: { touches: SwipeEvent[] }
) {
  if (entities.game.gameOver) return entities;

  const swipe = touches.find((t) => t.type === 'swipe' || t.type === 'end');
  if (!swipe?.event) return entities;

  const { translationX = 0, translationY = 0 } = swipe.event;

  let newDirection: Direction | null = null;

  // Determine swipe direction
  if (Math.abs(translationX) > Math.abs(translationY)) {
    // Horizontal swipe
    if (translationX > 30) newDirection = 'right';
    else if (translationX < -30) newDirection = 'left';
  } else {
    // Vertical swipe
    if (translationY > 30) newDirection = 'down';
    else if (translationY < -30) newDirection = 'up';
  }

  // Don't allow reversing direction
  if (newDirection && OPPOSITE_DIRECTIONS[entities.snake.direction] !== newDirection) {
    entities.snake.nextDirection = newDirection;
  }

  return entities;
}

// Move the snake
export function MoveSnake(
  entities: SnakeEntities,
  { time, dispatch }: { time: { current: number; delta: number }; dispatch: (event: any) => void }
) {
  if (entities.game.gameOver) return entities;

  const game = entities.game;
  const snake = entities.snake;

  // Check if it's time to move
  if (time.current - game.lastMoveTime < game.speed) {
    return entities;
  }

  game.lastMoveTime = time.current;

  // Apply queued direction change
  snake.direction = snake.nextDirection;

  // Calculate new head position
  const head = snake.body[0];
  let newHead: Position;

  switch (snake.direction) {
    case 'up':
      newHead = { x: head.x, y: head.y - 1 };
      break;
    case 'down':
      newHead = { x: head.x, y: head.y + 1 };
      break;
    case 'left':
      newHead = { x: head.x - 1, y: head.y };
      break;
    case 'right':
      newHead = { x: head.x + 1, y: head.y };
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
    dispatch({ type: 'game-over', score: game.score });
    return entities;
  }

  // Check self collision
  if (snake.body.some((segment) => segment.x === newHead.x && segment.y === newHead.y)) {
    game.gameOver = true;
    dispatch({ type: 'game-over', score: game.score });
    return entities;
  }

  // Move snake
  snake.body.unshift(newHead);

  // Check food collision
  const food = entities.food;
  if (newHead.x === food.position.x && newHead.y === food.position.y) {
    // Eat food - don't remove tail
    game.score += SNAKE.FOOD_SCORE;

    // Increase speed
    game.speed = Math.max(
      SNAKE.MIN_SPEED,
      SNAKE.INITIAL_SPEED - (snake.body.length - SNAKE.INITIAL_LENGTH) * SNAKE.SPEED_DECREMENT
    );

    // Spawn new food
    spawnFood(entities);
    dispatch({ type: 'eat-food', score: game.score, length: snake.body.length });
  } else {
    // Remove tail
    snake.body.pop();
  }

  return entities;
}

export const systems = [HandleSwipe, MoveSnake];
