import React from 'react';
import { View, StyleSheet } from 'react-native';
import { AsciiFrame } from '../../components/AsciiFrame';
import { ASCIIText } from '../../components/ASCIIText';
import { ASCII, FALLING_BLOCKS } from '../../utils/constants';
import { Board, Piece, TetrominoType, TETROMINOES } from './entities';

const BOARD_WIDTH = FALLING_BLOCKS.BOARD_WIDTH;
const BOARD_HEIGHT = FALLING_BLOCKS.BOARD_HEIGHT;
const EMPTY = '\u00A0';

interface BlocksRendererProps {
  board: Board;
  currentPiece: Piece | null;
  nextPiece: TetrominoType;
  level: number;
  lines: number;
}

export function BlocksRenderer({
  board,
  currentPiece,
  nextPiece,
  level,
  lines,
}: BlocksRendererProps) {
  const getMergedCell = (x: number, y: number): string | null => {
    if (currentPiece) {
      const px = x - currentPiece.x;
      const py = y - currentPiece.y;
      if (
        py >= 0 &&
        py < currentPiece.shape.length &&
        px >= 0 &&
        px < currentPiece.shape[py].length &&
        currentPiece.shape[py][px]
      ) {
        return currentPiece.color;
      }
    }

    if (y >= 0 && y < BOARD_HEIGHT && x >= 0 && x < BOARD_WIDTH) {
      return board[y][x];
    }

    return null;
  };

  const rows: string[] = [];
  for (let y = 0; y < BOARD_HEIGHT; y++) {
    let row = '';
    for (let x = 0; x < BOARD_WIDTH; x++) {
      row += getMergedCell(x, y) ? ASCII.DARK_BLOCK + ASCII.DARK_BLOCK : EMPTY + EMPTY;
    }
    rows.push(row);
  }

  const tetromino = TETROMINOES[nextPiece];

  return (
    <View style={styles.container}>
      <View style={styles.gameArea}>
        <AsciiFrame rows={rows} size="sm" innerPadding={1} borderColor="primary" defaultRowColor="accent" />
      </View>

      <View style={styles.sidePanel}>
        <ASCIIText color="primary" size="sm" center>NEXT</ASCIIText>
        <View style={styles.nextPieceContainer}>
          {Array.from({ length: 4 }).map((_, y) => {
            let row = '';
            for (let x = 0; x < 4; x++) {
              if (y < tetromino.shape.length && x < tetromino.shape[y].length && tetromino.shape[y][x]) {
                row += ASCII.MEDIUM_BLOCK + ASCII.MEDIUM_BLOCK;
              } else {
                row += EMPTY + EMPTY;
              }
            }

            return (
              <ASCIIText key={y} color="accent" size="sm">
                {row}
              </ASCIIText>
            );
          })}
        </View>

        <ASCIIText color="textDimmed" size="sm">LEVEL</ASCIIText>
        <ASCIIText color="accent" size="sm" glow>{level}</ASCIIText>

        <ASCIIText color="textDimmed" size="sm" style={styles.statLabel}>LINES</ASCIIText>
        <ASCIIText color="primary" size="sm">{lines}</ASCIIText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'center',
    gap: 10,
  },
  gameArea: {
    alignItems: 'center',
  },
  sidePanel: {
    alignItems: 'center',
    paddingTop: 16,
  },
  nextPieceContainer: {
    marginVertical: 10,
    alignItems: 'center',
  },
  statLabel: {
    marginTop: 14,
  },
});
