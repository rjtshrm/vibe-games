import { SNAKE } from '../../utils/constants';

const GAME_WIDTH = 14;
const GAME_HEIGHT = 14;

export type Direction = 'up' | 'down' | 'left' | 'right';

export interface Position {
  x: number;
  y: number;
}

export interface SnakeEntities {
  snake: {
    body: Position[];
    direction: Direction;
    nextDirection: Direction;
    renderer: any;
  };
  food: {
    position: Position;
    renderer: any;
  };
  game: {
    score: number;
    speed: number;
    gameOver: boolean;
    lastMoveTime: number;
    gridWidth: number;
    gridHeight: number;
  };
}

function getRandomPosition(exclude: Position[]): Position {
  let pos: Position;
  do {
    pos = {
      x: Math.floor(Math.random() * GAME_WIDTH),
      y: Math.floor(Math.random() * GAME_HEIGHT),
    };
  } while (exclude.some((p) => p.x === pos.x && p.y === pos.y));
  return pos;
}

export function createInitialEntities(): SnakeEntities {
  const centerX = Math.floor(GAME_WIDTH / 2);
  const centerY = Math.floor(GAME_HEIGHT / 2);

  // Create initial snake
  const initialBody: Position[] = [];
  for (let i = 0; i < SNAKE.INITIAL_LENGTH; i++) {
    initialBody.push({ x: centerX - i, y: centerY });
  }

  return {
    snake: {
      body: initialBody,
      direction: 'right',
      nextDirection: 'right',
      renderer: null,
    },
    food: {
      position: getRandomPosition(initialBody),
      renderer: null,
    },
    game: {
      score: 0,
      speed: SNAKE.INITIAL_SPEED,
      gameOver: false,
      lastMoveTime: 0,
      gridWidth: GAME_WIDTH,
      gridHeight: GAME_HEIGHT,
    },
  };
}

export function resetEntities(): SnakeEntities {
  return createInitialEntities();
}

export function spawnFood(entities: SnakeEntities): void {
  entities.food.position = getRandomPosition(entities.snake.body);
}
