import { analyzeRemote } from './remoteEngine';
import { analyzeWithRules } from './ruleEngine';
import type { RiskReport } from './types';

export type { RedFlag, RiskLevel, RiskReport } from './types';

export type AnalyzerMode = 'rules' | 'ai';

// EXPO_PUBLIC_ANALYZER=rules | ai (default: rules)
export function getAnalyzerMode(): AnalyzerMode {
  return process.env.EXPO_PUBLIC_ANALYZER === 'ai' ? 'ai' : 'rules';
}

export async function analyzeMessage(text: string): Promise<RiskReport> {
  if (getAnalyzerMode() === 'ai') {
    // Falls back to the local rules on any server problem.
    return analyzeRemote(text);
  }
  return analyzeWithRules(text);
}
