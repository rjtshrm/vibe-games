import { STACK_TOWER } from '../../utils/constants';
import { Block, MovingBlock } from './entities';

const GAME_WIDTH = STACK_TOWER.GAME_WIDTH;
const SNAP_TOLERANCE = 1;

export interface StackDropResult {
  nextBlock: Block;
  nextMovingBlock: MovingBlock;
  perfect: boolean;
  missed: boolean;
  gameOverReason?: string;
}

export function advanceMovingBlock(block: MovingBlock, deltaMs: number): MovingBlock {
  const deltaTime = deltaMs / 1000;
  const next = { ...block };

  next.x += next.direction * next.speed * deltaTime * 10;

  if (next.x <= 0) {
    next.x = 0;
    next.direction = 1;
  } else if (next.x + next.width >= GAME_WIDTH) {
    next.x = GAME_WIDTH - next.width;
    next.direction = -1;
  }

  return next;
}

export function resolveDrop(movingBlock: MovingBlock, topBlock: Block, nextY: number, speed: number): StackDropResult {
  const movingStart = clampColumn(Math.round(movingBlock.x), movingBlock.width);
  const movingEnd = movingStart + movingBlock.width;
  const topStart = topBlock.x;
  const topEnd = topStart + topBlock.width;

  const overlapStart = Math.max(movingStart, topStart);
  const overlapEnd = Math.min(movingEnd, topEnd);
  let overlapWidth = overlapEnd - overlapStart;

  if (overlapWidth <= 0) {
    return {
      nextBlock: { ...topBlock },
      nextMovingBlock: { ...movingBlock },
      perfect: false,
      missed: true,
      gameOverReason: 'No overlap with top block',
    };
  }

  const nearPerfect = Math.abs(movingStart - topStart) <= SNAP_TOLERANCE && movingBlock.width === topBlock.width;
  const perfect = nearPerfect || (movingStart === topStart && movingBlock.width === topBlock.width);

  if (nearPerfect) {
    overlapWidth = movingBlock.width;
  }

  if (overlapWidth < STACK_TOWER.MIN_BLOCK_WIDTH) {
    return {
      nextBlock: {
        x: overlapStart,
        y: nextY,
        width: overlapWidth,
        settled: true,
      },
      nextMovingBlock: { ...movingBlock },
      perfect,
      missed: false,
      gameOverReason: 'Block became too small',
    };
  }

  const settledX = perfect ? topStart : overlapStart;

  const nextBlock: Block = {
    x: settledX,
    y: nextY,
    width: overlapWidth,
    settled: true,
  };

  const nextMovingBlock: MovingBlock = {
    x: movingBlock.direction === 1 ? 0 : GAME_WIDTH - overlapWidth,
    width: overlapWidth,
    y: nextY + 1,
    settled: false,
    direction: movingBlock.direction,
    speed,
  };

  return {
    nextBlock,
    nextMovingBlock,
    perfect,
    missed: false,
  };
}

function clampColumn(x: number, width: number): number {
  return Math.max(0, Math.min(GAME_WIDTH - width, x));
}
