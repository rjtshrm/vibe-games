import { Dimensions } from 'react-native';
import { STACK_TOWER, COLORS } from '../../utils/constants';

const { width } = Dimensions.get('window');
const GAME_WIDTH = STACK_TOWER.GAME_WIDTH; // ASCII columns

export interface Block {
  x: number;
  width: number;
  y: number;
  settled: boolean;
}

export interface MovingBlock extends Block {
  direction: 1 | -1;
  speed: number;
}

export interface StackTowerEntities {
  stack: {
    blocks: Block[];
    renderer: any;
  };
  movingBlock: {
    block: MovingBlock;
    renderer: any;
  };
  game: {
    score: number;
    level: number;
    speed: number;
    gameOver: boolean;
    perfectStreak: number;
  };
}

export function createInitialEntities(): StackTowerEntities {
  const initialWidth = STACK_TOWER.INITIAL_BLOCK_WIDTH;
  const centerX = Math.floor((GAME_WIDTH - initialWidth) / 2);

  return {
    stack: {
      blocks: [
        {
          x: centerX,
          width: initialWidth,
          y: 0,
          settled: true,
        },
      ],
      renderer: null, // Will be set by renderer
    },
    movingBlock: {
      block: {
        x: 0,
        width: initialWidth,
        y: 1,
        direction: 1,
        speed: STACK_TOWER.INITIAL_SPEED,
        settled: false,
      },
      renderer: null,
    },
    game: {
      score: 0,
      level: 1,
      speed: STACK_TOWER.INITIAL_SPEED,
      gameOver: false,
      perfectStreak: 0,
    },
  };
}

export function resetEntities(): StackTowerEntities {
  return createInitialEntities();
}
