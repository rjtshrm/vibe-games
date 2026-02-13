import React from 'react';
import { AsciiFrame } from '../../components/AsciiFrame';
import { ASCII } from '../../utils/constants';
import { Position } from './entities';

const GAME_WIDTH = 14;
const GAME_HEIGHT = 14;
const EMPTY = '\u00A0';

interface SnakeRendererProps {
  body: Position[];
  foodPosition: Position;
}

export function SnakeRenderer({ body, foodPosition }: SnakeRendererProps) {
  const rows: string[] = [];

  for (let y = 0; y < GAME_HEIGHT; y++) {
    let row = '';
    for (let x = 0; x < GAME_WIDTH; x++) {
      if (body[0].x === x && body[0].y === y) {
        row += ASCII.SNAKE_HEAD;
      } else if (body.slice(1).some((segment) => segment.x === x && segment.y === y)) {
        row += ASCII.SNAKE_BODY;
      } else if (foodPosition.x === x && foodPosition.y === y) {
        row += ASCII.FOOD;
      } else {
        row += EMPTY;
      }
    }
    rows.push(row);
  }

  return (
    <AsciiFrame
      rows={rows}
      size="md"
      innerPadding={1}
      borderColor="primary"
      defaultRowColor="accent"
      getRowColor={(rowIndex) => {
        if (body[0].y === rowIndex) return 'primary';
        if (foodPosition.y === rowIndex) return 'secondary';
        return 'accent';
      }}
    />
  );
}
