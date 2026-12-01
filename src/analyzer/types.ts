// The analyzer contract. Both the local rule engine (Phase 1) and the
// server engine (Phase 2) must return exactly this shape.

export type RiskLevel = 'low' | 'medium' | 'high';

export interface RedFlag {
  id: string; // e.g. "gift_card_payment"
  plainEnglish: string; // short explanation a 6th grader can follow
}

export interface RiskReport {
  level: RiskLevel;
  redFlags: RedFlag[];
  nextStep: string; // ONE action, imperative, 15 words or fewer
  source: 'rules' | 'ai';
  disclaimer: string;
}

export const DISCLAIMER =
  'This is a guide, not a guarantee. When in doubt, call your trusted person.';
