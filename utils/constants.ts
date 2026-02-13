// Color scheme - ASCII/retro aesthetic
export const COLORS = {
  background: '#0a0a0a',
  primary: '#00ff41',      // Matrix green
  secondary: '#ff0080',    // Neon pink
  accent: '#00d4ff',       // Cyan
  warning: '#ffff00',      // Yellow
  dimmed: '#333333',
  text: '#ffffff',
  textDimmed: '#888888',
} as const;

// Game dimensions
export const GRID = {
  COLS: 20,
  ROWS: 30,
  CELL_SIZE: 16,
} as const;

// Game-specific constants
export const STACK_TOWER = {
  GAME_WIDTH: 20,
  INITIAL_BLOCK_WIDTH: 10,
  MIN_BLOCK_WIDTH: 1,
  INITIAL_SPEED: 7,
  MAX_SPEED: 22,
  SPEED_INCREMENT: 0.7,
  PERFECT_BONUS: 50,
  BLOCK_HEIGHT: 2,
} as const;

export const SNAKE = {
  INITIAL_LENGTH: 3,
  INITIAL_SPEED: 120, // ms between moves (faster)
  MIN_SPEED: 40,
  SPEED_DECREMENT: 4, // faster as snake grows
  FOOD_SCORE: 10,
} as const;

export const ENDLESS_RUNNER = {
  LANES: 3,
  INITIAL_SPEED: 8,
  MAX_SPEED: 18,
  SPEED_INCREMENT: 0.12,
  OBSTACLE_SPAWN_RATE: 0.022,
  COLLECTIBLE_SPAWN_RATE: 0.02,
  COLLECTIBLE_SCORE: 50,
  DISTANCE_SCORE_RATE: 1,
} as const;

export const FALLING_BLOCKS = {
  INITIAL_SPEED: 500, // ms between drops (faster)
  MIN_SPEED: 80,
  SPEED_DECREMENT: 30,
  LINE_CLEAR_SCORE: 100,
  COMBO_MULTIPLIER: 2,
  BOARD_WIDTH: 10,
  BOARD_HEIGHT: 16,
} as const;

// Storage keys
export const STORAGE_KEYS = {
  HIGH_SCORES: 'ascii_arcade_high_scores',
  SETTINGS: 'ascii_arcade_settings',
} as const;

// Game IDs
export const GAME_IDS = {
  STACK_TOWER: 'stack-tower',
  ENDLESS_RUNNER: 'endless-runner',
  SNAKE: 'snake',
  FALLING_BLOCKS: 'falling-blocks',
} as const;

export type GameId = typeof GAME_IDS[keyof typeof GAME_IDS];
export const APP_BUILD = 'V2.3-2026-02-12-22:30';

// ASCII characters for rendering
export const ASCII = {
  // Borders
  TOP_LEFT: '╔',
  TOP_RIGHT: '╗',
  BOTTOM_LEFT: '╚',
  BOTTOM_RIGHT: '╝',
  HORIZONTAL: '═',
  VERTICAL: '║',

  // Blocks
  FULL_BLOCK: '█',
  LIGHT_BLOCK: '░',
  MEDIUM_BLOCK: '▒',
  DARK_BLOCK: '▓',

  // Snake
  SNAKE_HEAD: '◉',
  SNAKE_BODY: '○',
  FOOD: '✦',

  // Runner
  PLAYER: '@',
  OBSTACLE: '#',
  COLLECTIBLE: '*',

  // Tetris
  FILLED: '▓▓',
  EMPTY: '  ',
  PREVIEW: '░░',
} as const;
