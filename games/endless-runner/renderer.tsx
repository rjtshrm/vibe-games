import React from 'react';
import { AsciiFrame } from '../../components/AsciiFrame';
import { ASCII } from '../../utils/constants';
import { ENDLESS_RUNNER } from '../../utils/constants';
import { Obstacle, getLaneX } from './entities';

const GAME_WIDTH = 15;
const GAME_HEIGHT = 20;
const LANE_WIDTH = Math.floor(GAME_WIDTH / ENDLESS_RUNNER.LANES);
const EMPTY = '\u00A0';

interface RunnerRendererProps {
  playerLane: number;
  playerY: number;
  obstacles: Obstacle[];
}

export function RunnerRenderer({ playerLane, playerY, obstacles }: RunnerRendererProps) {
  const rows: string[] = [];

  for (let y = 0; y < GAME_HEIGHT; y++) {
    let row = '';
    const isPlayerRow = y === Math.floor(playerY);

    for (let x = 0; x < GAME_WIDTH; x++) {
      const playerX = getLaneX(playerLane, LANE_WIDTH);
      if (isPlayerRow && x === playerX) {
        row += ASCII.PLAYER;
        continue;
      }

      let obstacleCell = '';
      for (const obstacle of obstacles) {
        const obstacleX = getLaneX(obstacle.lane, LANE_WIDTH);
        if (Math.floor(obstacle.y) === y && x === obstacleX) {
          obstacleCell = obstacle.type === 'obstacle' ? ASCII.OBSTACLE : ASCII.COLLECTIBLE;
          break;
        }
      }

      if (obstacleCell) {
        row += obstacleCell;
      } else {
        row += x % LANE_WIDTH === 0 ? '·' : EMPTY;
      }
    }

    rows.push(row);
  }

  return (
    <AsciiFrame
      rows={rows}
      size="sm"
      innerPadding={1}
      borderColor="primary"
      defaultRowColor="dimmed"
      getRowColor={(rowIndex) => {
        if (rowIndex === Math.floor(playerY)) return 'primary';
        if (obstacles.some((o) => Math.floor(o.y) === rowIndex && o.type === 'obstacle')) {
          return 'secondary';
        }
        if (obstacles.some((o) => Math.floor(o.y) === rowIndex && o.type === 'collectible')) {
          return 'warning';
        }
        return 'dimmed';
      }}
    />
  );
}
