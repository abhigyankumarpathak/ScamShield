import { analyzeWithRules } from './ruleEngine';
import type { RiskLevel, RiskReport } from './types';

export const REMOTE_TIMEOUT_MS = 8000;

// Server URL comes from EXPO_PUBLIC_API_URL (not secret - the key lives
// only on the server).
export function getApiUrl(): string | undefined {
  return process.env.EXPO_PUBLIC_API_URL || undefined;
}

const LEVELS: RiskLevel[] = ['low', 'medium', 'high'];

function isRiskReport(value: unknown): value is RiskReport {
  if (!value || typeof value !== 'object') return false;
  const r = value as Record<string, unknown>;
  return (
    LEVELS.includes(r.level as RiskLevel) &&
    Array.isArray(r.redFlags) &&
    r.redFlags.every(
      (f) => f && typeof f.id === 'string' && typeof f.plainEnglish === 'string',
    ) &&
    typeof r.nextStep === 'string' &&
    typeof r.disclaimer === 'string'
  );
}

// Asks the server. On ANY problem (no URL, offline, timeout, error, bad
// reply) it falls back to the local rules so the user always gets an answer.
export async function analyzeRemote(
  text: string,
  options: { apiUrl?: string; timeoutMs?: number; fetchImpl?: typeof fetch } = {},
): Promise<RiskReport> {
  const apiUrl = options.apiUrl ?? getApiUrl();
  const fetchImpl = options.fetchImpl ?? fetch;
  if (!apiUrl) return analyzeWithRules(text);

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), options.timeoutMs ?? REMOTE_TIMEOUT_MS);
  try {
    const res = await fetchImpl(`${apiUrl.replace(/\/$/, '')}/api/analyze`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text }),
      signal: controller.signal,
    });
    if (!res.ok) return analyzeWithRules(text);
    const data: unknown = await res.json();
    if (!isRiskReport(data)) return analyzeWithRules(text);
    return { ...data, source: 'ai' };
  } catch {
    return analyzeWithRules(text);
  } finally {
    clearTimeout(timer);
  }
}
