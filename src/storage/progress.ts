import { StorageKeys } from './keys';
import { readJSON, writeJSON } from './storage';

export interface LessonResult {
  completed: boolean;
  bestScore: number;
  total: number;
  completedAt: string; // ISO date of the first finish
}

export type LessonProgress = Record<string, LessonResult>;

export function getLessonProgress(): Promise<LessonProgress> {
  return readJSON<LessonProgress>(StorageKeys.lessonProgress, {});
}

export async function saveLessonResult(
  lessonId: string,
  score: number,
  total: number,
): Promise<LessonProgress> {
  const progress = await getLessonProgress();
  const prev = progress[lessonId];
  progress[lessonId] = {
    completed: true,
    bestScore: Math.max(score, prev?.bestScore ?? 0),
    total,
    completedAt: prev?.completedAt ?? new Date().toISOString(),
  };
  await writeJSON(StorageKeys.lessonProgress, progress);
  return progress;
}

export async function countCompletedLessons(): Promise<number> {
  const progress = await getLessonProgress();
  return Object.values(progress).filter((p) => p.completed).length;
}
