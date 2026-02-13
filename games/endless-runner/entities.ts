import { ENDLESS_RUNNER } from '../../utils/constants';

const GAME_WIDTH = 15;
const GAME_HEIGHT = 20;
const LANE_WIDTH = Math.floor(GAME_WIDTH / ENDLESS_RUNNER.LANES);

export interface Position {
  x: number;
  y: number;
}

export interface Obstacle {
  lane: number;
  y: number;
  type: 'obstacle' | 'collectible';
}

export interface RunnerEntities {
  player: {
    lane: number;
    targetLane: number;
    y: number;
    renderer: any;
  };
  obstacles: {
    items: Obstacle[];
    renderer: any;
  };
  game: {
    score: number;
    distanceScore: number;
    bonusScore: number;
    distance: number;
    speed: number;
    gameOver: boolean;
    lastSpawnTime: number;
    gridWidth: number;
    gridHeight: number;
    laneWidth: number;
  };
}

export function createInitialEntities(): RunnerEntities {
  return {
    player: {
      lane: 1, // Middle lane (0, 1, 2)
      targetLane: 1,
      y: GAME_HEIGHT - 3,
      renderer: null,
    },
    obstacles: {
      items: [],
      renderer: null,
    },
    game: {
      score: 0,
      distanceScore: 0,
      bonusScore: 0,
      distance: 0,
      speed: ENDLESS_RUNNER.INITIAL_SPEED,
      gameOver: false,
      lastSpawnTime: 0,
      gridWidth: GAME_WIDTH,
      gridHeight: GAME_HEIGHT,
      laneWidth: LANE_WIDTH,
    },
  };
}

export function resetEntities(): RunnerEntities {
  return createInitialEntities();
}

export function getLaneX(lane: number, laneWidth: number): number {
  return Math.floor(lane * laneWidth + laneWidth / 2);
}
