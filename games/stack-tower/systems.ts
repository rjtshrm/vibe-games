import { STACK_TOWER } from '../../utils/constants';
import { StackTowerEntities, Block, MovingBlock } from './entities';

const GAME_WIDTH = 20;

interface TouchEvent {
  type: string;
  event?: any;
}

// Move the block left and right
export function MoveBlock(
  entities: StackTowerEntities,
  { time }: { time: { delta: number } }
) {
  if (entities.game.gameOver) return entities;

  const block = entities.movingBlock.block;
  const deltaTime = time.delta / 1000; // Convert to seconds

  // Move block
  block.x += block.direction * block.speed * deltaTime * 10;

  // Bounce off walls
  if (block.x <= 0) {
    block.x = 0;
    block.direction = 1;
  } else if (block.x + block.width >= GAME_WIDTH) {
    block.x = GAME_WIDTH - block.width;
    block.direction = -1;
  }

  return entities;
}

// Handle tap to drop block
export function HandleInput(
  entities: StackTowerEntities,
  { touches, dispatch }: { touches: TouchEvent[]; dispatch: (event: any) => void }
) {
  if (entities.game.gameOver) return entities;

  const tap = touches.find((t) => t.type === 'press');
  if (!tap) return entities;

  const movingBlock = entities.movingBlock.block;
  const stack = entities.stack.blocks;
  const topBlock = stack[stack.length - 1];

  // Calculate overlap
  const overlapStart = Math.max(movingBlock.x, topBlock.x);
  const overlapEnd = Math.min(
    movingBlock.x + movingBlock.width,
    topBlock.x + topBlock.width
  );
  const overlapWidth = Math.floor(overlapEnd - overlapStart);

  if (overlapWidth <= 0) {
    // Miss - game over
    entities.game.gameOver = true;
    dispatch({ type: 'game-over', score: entities.game.score });
    return entities;
  }

  // Check for perfect stack
  const isPerfect =
    Math.abs(movingBlock.x - topBlock.x) < 0.5 &&
    movingBlock.width === topBlock.width;

  if (isPerfect) {
    entities.game.perfectStreak++;
    entities.game.score += STACK_TOWER.PERFECT_BONUS * entities.game.perfectStreak;
    dispatch({ type: 'perfect-stack', streak: entities.game.perfectStreak });
  } else {
    entities.game.perfectStreak = 0;
  }

  // Create new settled block (trimmed to overlap)
  const newBlock: Block = {
    x: overlapStart,
    width: overlapWidth,
    y: stack.length,
    settled: true,
  };

  stack.push(newBlock);

  // Add score for block placement
  entities.game.score += overlapWidth * 10;
  entities.game.level++;

  // Increase speed
  entities.game.speed = Math.min(
    STACK_TOWER.MAX_SPEED,
    STACK_TOWER.INITIAL_SPEED + entities.game.level * STACK_TOWER.SPEED_INCREMENT
  );

  // Check if block is too small
  if (overlapWidth < STACK_TOWER.MIN_BLOCK_WIDTH) {
    entities.game.gameOver = true;
    dispatch({ type: 'game-over', score: entities.game.score });
    return entities;
  }

  // Setup next moving block
  movingBlock.x = movingBlock.direction === 1 ? 0 : GAME_WIDTH - overlapWidth;
  movingBlock.width = overlapWidth;
  movingBlock.y = stack.length;
  movingBlock.speed = entities.game.speed;

  dispatch({ type: 'block-placed', score: entities.game.score, level: entities.game.level });

  return entities;
}

export const systems = [MoveBlock, HandleInput];
