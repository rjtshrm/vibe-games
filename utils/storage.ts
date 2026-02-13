import AsyncStorage from '@react-native-async-storage/async-storage';
import { STORAGE_KEYS, GameId } from './constants';

export interface HighScore {
  score: number;
  date: string;
}

export interface HighScores {
  [gameId: string]: HighScore[];
}

const MAX_SCORES_PER_GAME = 10;

export async function getHighScores(): Promise<HighScores> {
  try {
    const data = await AsyncStorage.getItem(STORAGE_KEYS.HIGH_SCORES);
    return data ? JSON.parse(data) : {};
  } catch (error) {
    console.error('Error reading high scores:', error);
    return {};
  }
}

export async function getGameHighScores(gameId: GameId): Promise<HighScore[]> {
  const scores = await getHighScores();
  return scores[gameId] || [];
}

export async function getBestScore(gameId: GameId): Promise<number> {
  const scores = await getGameHighScores(gameId);
  return scores.length > 0 ? scores[0].score : 0;
}

export async function saveHighScore(gameId: GameId, score: number): Promise<boolean> {
  try {
    const allScores = await getHighScores();
    const gameScores = allScores[gameId] || [];

    const newScore: HighScore = {
      score,
      date: new Date().toISOString(),
    };

    // Insert score in sorted position
    let inserted = false;
    for (let i = 0; i < gameScores.length; i++) {
      if (score > gameScores[i].score) {
        gameScores.splice(i, 0, newScore);
        inserted = true;
        break;
      }
    }

    if (!inserted && gameScores.length < MAX_SCORES_PER_GAME) {
      gameScores.push(newScore);
      inserted = true;
    }

    // Keep only top scores
    allScores[gameId] = gameScores.slice(0, MAX_SCORES_PER_GAME);

    await AsyncStorage.setItem(STORAGE_KEYS.HIGH_SCORES, JSON.stringify(allScores));

    // Return true if this is a new high score (first place)
    return allScores[gameId][0].score === score;
  } catch (error) {
    console.error('Error saving high score:', error);
    return false;
  }
}

export async function clearHighScores(): Promise<void> {
  try {
    await AsyncStorage.removeItem(STORAGE_KEYS.HIGH_SCORES);
  } catch (error) {
    console.error('Error clearing high scores:', error);
  }
}
