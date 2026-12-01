import { StorageKeys } from './keys';
import { readJSON, writeJSON } from './storage';

// Anonymous "Was this helpful?" counts, kept on this phone only.
// No message text is ever stored here.
export interface FeedbackCounts {
  helpful: number;
  notHelpful: number;
}

const empty: FeedbackCounts = { helpful: 0, notHelpful: 0 };

export function getFeedbackCounts(): Promise<FeedbackCounts> {
  return readJSON(StorageKeys.feedback, empty);
}

export async function recordFeedback(helpful: boolean): Promise<FeedbackCounts> {
  const current = await getFeedbackCounts();
  const next = {
    helpful: current.helpful + (helpful ? 1 : 0),
    notHelpful: current.notHelpful + (helpful ? 0 : 1),
  };
  await writeJSON(StorageKeys.feedback, next);
  return next;
}

export async function resetFeedback(): Promise<void> {
  await writeJSON(StorageKeys.feedback, empty);
}
