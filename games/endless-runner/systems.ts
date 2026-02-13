import { ENDLESS_RUNNER } from '../../utils/constants';
import { RunnerEntities, Obstacle, getLaneX } from './entities';

interface SwipeEvent {
  type: string;
  event?: {
    translationX?: number;
    translationY?: number;
  };
}

// Handle swipe input to change lanes
export function HandleSwipe(
  entities: RunnerEntities,
  { touches }: { touches: SwipeEvent[] }
) {
  if (entities.game.gameOver) return entities;

  const swipe = touches.find((t) => t.type === 'swipe' || t.type === 'end');
  if (!swipe?.event) return entities;

  const { translationX = 0 } = swipe.event;

  // Only handle horizontal swipes
  if (Math.abs(translationX) > 30) {
    if (translationX > 0 && entities.player.lane < ENDLESS_RUNNER.LANES - 1) {
      entities.player.targetLane = entities.player.lane + 1;
    } else if (translationX < 0 && entities.player.lane > 0) {
      entities.player.targetLane = entities.player.lane - 1;
    }
  }

  return entities;
}

// Smoothly move player to target lane
export function MovePlayer(
  entities: RunnerEntities,
  { time }: { time: { delta: number } }
) {
  if (entities.game.gameOver) return entities;

  const player = entities.player;

  // Instantly move to target lane for now
  if (player.lane !== player.targetLane) {
    player.lane = player.targetLane;
  }

  return entities;
}

// Spawn and move obstacles
export function UpdateObstacles(
  entities: RunnerEntities,
  { time, dispatch }: { time: { current: number; delta: number }; dispatch: (event: any) => void }
) {
  if (entities.game.gameOver) return entities;

  const game = entities.game;
  const obstacles = entities.obstacles;
  const deltaTime = time.delta / 1000;

  // Update distance and score
  game.distance += game.speed * deltaTime;
  game.score = Math.floor(game.distance * ENDLESS_RUNNER.DISTANCE_SCORE_RATE);

  // Increase speed over time
  game.speed = Math.min(
    ENDLESS_RUNNER.MAX_SPEED,
    ENDLESS_RUNNER.INITIAL_SPEED + game.distance * ENDLESS_RUNNER.SPEED_INCREMENT * 0.01
  );

  // Move obstacles down
  obstacles.items.forEach((obstacle) => {
    obstacle.y += game.speed * deltaTime * 2;
  });

  // Remove off-screen obstacles
  obstacles.items = obstacles.items.filter((o) => o.y < game.gridHeight + 2);

  // Spawn new obstacles
  if (Math.random() < ENDLESS_RUNNER.OBSTACLE_SPAWN_RATE) {
    const lane = Math.floor(Math.random() * ENDLESS_RUNNER.LANES);
    obstacles.items.push({
      lane,
      y: -2,
      type: 'obstacle',
    });
  }

  // Spawn collectibles
  if (Math.random() < ENDLESS_RUNNER.COLLECTIBLE_SPAWN_RATE) {
    const lane = Math.floor(Math.random() * ENDLESS_RUNNER.LANES);
    // Don't spawn on existing obstacle
    const hasObstacle = obstacles.items.some((o) => o.lane === lane && o.y < 2);
    if (!hasObstacle) {
      obstacles.items.push({
        lane,
        y: -2,
        type: 'collectible',
      });
    }
  }

  return entities;
}

// Check collisions
export function CheckCollisions(
  entities: RunnerEntities,
  { dispatch }: { dispatch: (event: any) => void }
) {
  if (entities.game.gameOver) return entities;

  const player = entities.player;
  const obstacles = entities.obstacles;
  const game = entities.game;

  // Check each obstacle
  for (let i = obstacles.items.length - 1; i >= 0; i--) {
    const obstacle = obstacles.items[i];

    // Check if in collision range
    if (
      obstacle.lane === player.lane &&
      obstacle.y >= player.y - 1 &&
      obstacle.y <= player.y + 1
    ) {
      if (obstacle.type === 'obstacle') {
        // Hit obstacle - game over
        game.gameOver = true;
        dispatch({ type: 'game-over', score: game.score });
        return entities;
      } else if (obstacle.type === 'collectible') {
        // Collect item
        game.score += ENDLESS_RUNNER.COLLECTIBLE_SCORE;
        obstacles.items.splice(i, 1);
        dispatch({ type: 'collect', score: game.score });
      }
    }
  }

  return entities;
}

export const systems = [HandleSwipe, MovePlayer, UpdateObstacles, CheckCollisions];
