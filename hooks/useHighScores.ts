import { useState, useEffect, useCallback } from 'react';
import { GameId } from '../utils/constants';
import {
  getHighScores,
  getGameHighScores,
  getBestScore,
  saveHighScore,
  HighScore,
  HighScores,
} from '../utils/storage';

export function useHighScores() {
  const [scores, setScores] = useState<HighScores>({});
  const [loading, setLoading] = useState(true);

  const loadScores = useCallback(async () => {
    setLoading(true);
    const data = await getHighScores();
    setScores(data);
    setLoading(false);
  }, []);

  useEffect(() => {
    loadScores();
  }, [loadScores]);

  const getBest = useCallback((gameId: GameId): number => {
    const gameScores = scores[gameId];
    return gameScores && gameScores.length > 0 ? gameScores[0].score : 0;
  }, [scores]);

  const saveScore = useCallback(async (gameId: GameId, score: number): Promise<boolean> => {
    const isNewBest = await saveHighScore(gameId, score);
    await loadScores(); // Refresh scores
    return isNewBest;
  }, [loadScores]);

  return {
    scores,
    loading,
    getBest,
    saveScore,
    refresh: loadScores,
  };
}

export function useGameHighScores(gameId: GameId) {
  const [scores, setScores] = useState<HighScore[]>([]);
  const [bestScore, setBestScore] = useState(0);
  const [loading, setLoading] = useState(true);

  const loadScores = useCallback(async () => {
    setLoading(true);
    const [gameScores, best] = await Promise.all([
      getGameHighScores(gameId),
      getBestScore(gameId),
    ]);
    setScores(gameScores);
    setBestScore(best);
    setLoading(false);
  }, [gameId]);

  useEffect(() => {
    loadScores();
  }, [loadScores]);

  const saveScore = useCallback(async (score: number): Promise<boolean> => {
    const isNewBest = await saveHighScore(gameId, score);
    await loadScores();
    return isNewBest;
  }, [gameId, loadScores]);

  return {
    scores,
    bestScore,
    loading,
    saveScore,
    refresh: loadScores,
  };
}
