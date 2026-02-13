import React from 'react';
import { AsciiFrame } from '../../components/AsciiFrame';
import { ASCII } from '../../utils/constants';
import { STACK_TOWER } from '../../utils/constants';

interface StackBlock {
  x: number;
  y: number;
  width: number;
  settled: boolean;
}

interface StackMovingBlock extends StackBlock {
  direction?: 1 | -1;
}

const GAME_WIDTH = STACK_TOWER.GAME_WIDTH;
const VISIBLE_ROWS = 14;
const EMPTY = '\u00A0';

interface StackRendererProps {
  blocks: StackBlock[];
  movingBlock: StackMovingBlock;
  level: number;
}

export function StackRenderer({ blocks, movingBlock, level }: StackRendererProps) {
  const cameraOffset = Math.max(0, level - VISIBLE_ROWS + 4);
  const movingRow = Math.floor(movingBlock.y);

  const rows: string[] = [];
  for (let row = VISIBLE_ROWS - 1; row >= 0; row--) {
    const actualRow = row + cameraOffset;
    const cells = new Array<string>(GAME_WIDTH).fill(EMPTY);

    const settledBlock = blocks.find((block) => block.y === actualRow);
    if (settledBlock) {
      const start = Math.max(0, settledBlock.x);
      const end = Math.min(GAME_WIDTH, settledBlock.x + settledBlock.width);
      for (let x = start; x < end; x++) {
        cells[x] = ASCII.DARK_BLOCK;
      }
    }

    if (actualRow === movingRow && !movingBlock.settled) {
      const start = Math.max(0, Math.round(movingBlock.x));
      const end = Math.min(GAME_WIDTH, start + movingBlock.width);
      for (let x = start; x < end; x++) {
        cells[x] = ASCII.FULL_BLOCK;
      }
    }

    rows.push(cells.join(''));
  }

  return (
    <AsciiFrame
      rows={rows}
      size="md"
      innerPadding={2}
      borderColor="primary"
      defaultRowColor="accent"
      getRowColor={(rowIndex) => {
        const actualRow = VISIBLE_ROWS - 1 - rowIndex + cameraOffset;
        return actualRow === movingRow ? 'primary' : 'accent';
      }}
    />
  );
}
