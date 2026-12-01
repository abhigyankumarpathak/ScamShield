import { StorageKeys } from './keys';
import { readJSON, writeJSON } from './storage';

// Kept on this phone only. The round log lets the team compare scores
// before and after someone takes the lessons (Diamond Challenge evidence).
export interface RoundRecord {
  score: number;
  total: number;
  lessonsDone: number;
  playedAt: string; // ISO date
}

export interface PracticeStats {
  bestScore: number;
  bestStreak: number;
  roundsPlayed: number;
  rounds: RoundRecord[];
}

const MAX_ROUNDS_KEPT = 100;

export const emptyStats: PracticeStats = { bestScore: 0, bestStreak: 0, roundsPlayed: 0, rounds: [] };

export function getPracticeStats(): Promise<PracticeStats> {
  return readJSON(StorageKeys.practiceStats, emptyStats);
}

export async function saveRound(round: RoundRecord, longestStreak: number): Promise<PracticeStats> {
  const stats = await getPracticeStats();
  const next: PracticeStats = {
    bestScore: Math.max(stats.bestScore, round.score),
    bestStreak: Math.max(stats.bestStreak, longestStreak),
    roundsPlayed: stats.roundsPlayed + 1,
    rounds: [...stats.rounds, round].slice(-MAX_ROUNDS_KEPT),
  };
  await writeJSON(StorageKeys.practiceStats, next);
  return next;
}

// Average score for rounds played with no lessons done vs. some lessons done.
export function beforeAfterLessons(rounds: RoundRecord[]) {
  const avg = (rs: RoundRecord[]) =>
    rs.length === 0 ? null : rs.reduce((s, r) => s + r.score / r.total, 0) / rs.length;
  return {
    before: avg(rounds.filter((r) => r.lessonsDone === 0)),
    after: avg(rounds.filter((r) => r.lessonsDone > 0)),
  };
}
