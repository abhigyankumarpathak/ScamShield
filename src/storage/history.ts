import type { RiskLevel } from '@/analyzer/types';

import { StorageKeys } from './keys';
import { readJSON, removeKey, writeJSON } from './storage';

// Only used when the user turns on "Keep history of checks on this phone"
// (off by default). Never sent anywhere.
export interface HistoryEntry {
  text: string;
  level: RiskLevel;
  checkedAt: string; // ISO date
}

const MAX_ENTRIES = 50;

export function getHistory(): Promise<HistoryEntry[]> {
  return readJSON<HistoryEntry[]>(StorageKeys.checkHistory, []);
}

export async function addToHistory(entry: HistoryEntry): Promise<void> {
  const current = await getHistory();
  await writeJSON(StorageKeys.checkHistory, [entry, ...current].slice(0, MAX_ENTRIES));
}

export function clearHistory(): Promise<void> {
  return removeKey(StorageKeys.checkHistory);
}
