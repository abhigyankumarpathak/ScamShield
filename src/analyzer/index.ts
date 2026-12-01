import { analyzeWithRules } from './ruleEngine';
import type { RiskReport } from './types';

export type { RedFlag, RiskLevel, RiskReport } from './types';

export type AnalyzerMode = 'rules' | 'ai';

// EXPO_PUBLIC_ANALYZER=rules | ai (default: rules)
export function getAnalyzerMode(): AnalyzerMode {
  return process.env.EXPO_PUBLIC_ANALYZER === 'ai' ? 'ai' : 'rules';
}

export async function analyzeMessage(text: string): Promise<RiskReport> {
  // The server engine is added in Phase 2. Until then "ai" mode also uses
  // the local rules, so the user always gets an answer.
  return analyzeWithRules(text);
}
