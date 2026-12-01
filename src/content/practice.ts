import data from './practice-messages.json';

export interface PracticeMessage {
  id: string;
  from: string;
  text: string;
  isScam: boolean;
  explanation: string;
}

export const practiceMessages = data.messages as PracticeMessage[];

export const ROUND_SIZE = 10;

// Random set for one round. rng is passed in so tests can be repeatable.
export function pickRound(
  messages: PracticeMessage[] = practiceMessages,
  size: number = ROUND_SIZE,
  rng: () => number = Math.random,
): PracticeMessage[] {
  const copy = [...messages];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, Math.min(size, copy.length));
}
