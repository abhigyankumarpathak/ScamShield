import { analyzeMessage } from '@/analyzer';
import { analyzeDetailed, isLookalike, normalize, registrableDomain } from '@/analyzer/ruleEngine';
import { rules } from '@/analyzer/rules';
import { DISCLAIMER, type RiskLevel } from '@/analyzer/types';

import fixtures from './fixtures/messages.json';

interface ScamFixture {
  id: string;
  category: string;
  text: string;
  expect: string[];
}
interface LegitFixture {
  id: string;
  category: string;
  text: string;
  related: string[];
}

const scams = fixtures.scam as ScamFixture[];
const legits = fixtures.legit as LegitFixture[];

const run = (text: string) => analyzeDetailed(text);

describe('fixture set', () => {
  it('has enough labeled examples', () => {
    expect(scams.length).toBeGreaterThanOrEqual(25);
    expect(legits.length).toBeGreaterThanOrEqual(15);
    const ids = [...scams, ...legits].map((f) => f.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});

describe('scam messages', () => {
  it.each(scams.map((s) => [s.id, s] as const))('%s is medium or high risk', (_id, s) => {
    const { report, score, firedRuleIds } = run(s.text);
    if (report.level === 'low') {
      throw new Error(`${s.id} scored low (score ${score}, rules: ${firedRuleIds.join(', ')})`);
    }
  });

  it.each(scams.map((s) => [s.id, s] as const))('%s fires its expected rules', (_id, s) => {
    const { firedRuleIds } = run(s.text);
    const missing = s.expect.filter((id) => !firedRuleIds.includes(id));
    expect({ id: s.id, missing }).toEqual({ id: s.id, missing: [] });
  });
});

describe('legit messages', () => {
  it('at least 80% come out low risk', () => {
    const results = legits.map((l) => ({ l, a: run(l.text) }));
    const low = results.filter((r) => r.a.report.level === 'low');
    const misses = results
      .filter((r) => r.a.report.level !== 'low')
      .map((r) => `${r.l.id} -> ${r.a.report.level} (${r.a.firedRuleIds.join(', ')})`);
    if (low.length / legits.length < 0.8) {
      throw new Error(`Only ${low.length}/${legits.length} legit were low:\n${misses.join('\n')}`);
    }
  });
});

describe('every rule is covered by fixtures', () => {
  it.each(rules.map((r) => [r.id] as const))('%s', (ruleId) => {
    const firesOnScam = scams.some((s) => run(s.text).firedRuleIds.includes(ruleId));
    expect({ ruleId, firesOnScam }).toEqual({ ruleId, firesOnScam: true });

    const relatedLegit = legits.filter((l) => l.related.includes(ruleId));
    const lowRelated = relatedLegit.filter((l) => run(l.text).report.level === 'low');
    expect({ ruleId, hasLowLegitNearMiss: lowRelated.length > 0 }).toEqual({
      ruleId,
      hasLowLegitNearMiss: true,
    });
  });
});

describe('report contract and copy', () => {
  const all = [...scams.map((s) => s.text), ...legits.map((l) => l.text)];

  it('always matches the RiskReport shape', () => {
    for (const text of all) {
      const { report } = run(text);
      expect(['low', 'medium', 'high']).toContain(report.level);
      expect(report.source).toBe('rules');
      expect(report.disclaimer).toBe(DISCLAIMER);
      for (const flag of report.redFlags) {
        expect(flag.id).toMatch(/^[a-z_]+$/);
        expect(flag.plainEnglish.length).toBeGreaterThan(10);
      }
    }
  });

  it('next step is one short action that never repeats a link or number from the message', () => {
    for (const text of all) {
      const { nextStep } = run(text).report;
      expect(nextStep.split(/\s+/).length).toBeLessThanOrEqual(15);
      expect(nextStep).not.toMatch(/\d/);
      expect(nextStep).not.toMatch(/https?:|www\.|\.(com|net|org|top|xyz|ly)\b/i);
    }
  });

  it('never calls anything "safe"', () => {
    const copy = [
      ...rules.map((r) => r.plainEnglish),
      ...all.map((t) => run(t).report.nextStep),
      DISCLAIMER,
    ];
    for (const line of copy) expect(line).not.toMatch(/\bsafe\b/i);
  });

  it('red flag explanations avoid jargon and keep sentences short', () => {
    const jargon = /\b(phishing|smishing|vishing|credential|authenticat|domain|url|malware|tld|spoof)/i;
    for (const r of rules) {
      expect({ id: r.id, jargon: jargon.test(r.plainEnglish) }).toEqual({ id: r.id, jargon: false });
      for (const sentence of r.plainEnglish.split(/[.!?]\s/)) {
        expect(sentence.split(/\s+/).length).toBeLessThanOrEqual(20);
      }
    }
  });

  it('empty or harmless text is low risk', () => {
    expect(run('').report.level).toBe('low');
    expect(run('See you at lunch tomorrow!').report.level).toBe('low');
  });

  it('analyzeMessage returns the same report asynchronously', async () => {
    const text = scams[0].text;
    await expect(analyzeMessage(text)).resolves.toEqual(run(text).report);
  });
});

describe('link helpers', () => {
  it('finds the registrable part of a domain', () => {
    expect(registrableDomain('secure.chase.com')).toBe('chase.com');
    expect(registrableDomain('appleid.apple.com.verify-user.xyz')).toBe('verify-user.xyz');
    expect(registrableDomain('shop.example.co.uk')).toBe('example.co.uk');
  });

  it('spots look-alike domains but not the real ones', () => {
    expect(isLookalike('amaz0n-support.com')).toBe(true);
    expect(isLookalike('paypa1.com')).toBe(true);
    expect(isLookalike('chase-secure.net')).toBe(true);
    expect(isLookalike('amazon.com')).toBe(false);
    expect(isLookalike('smile.amazon.com')).toBe(false);
    expect(isLookalike('groups.google.com')).toBe(false);
    expect(isLookalike('purchase.com')).toBe(false);
    expect(isLookalike('ssa.gov')).toBe(false);
  });

  it('normalizes curly quotes and case', () => {
    expect(normalize('DON’T Tell')).toBe("don't tell");
  });
});

// Prints a small table we can use in the pitch deck. (A test rather than
// afterAll, because Jest drops afterAll logs when running files in parallel.)
it('prints the accuracy table', () => {
  const levelOf = (t: string): RiskLevel => run(t).report.level;
  const byCat = new Map<string, { n: number; flagged: number; high: number }>();
  for (const s of scams) {
    const row = byCat.get(s.category) ?? { n: 0, flagged: 0, high: 0 };
    const lvl = levelOf(s.text);
    row.n += 1;
    if (lvl !== 'low') row.flagged += 1;
    if (lvl === 'high') row.high += 1;
    byCat.set(s.category, row);
  }
  const scamFlagged = scams.filter((s) => levelOf(s.text) !== 'low').length;
  const legitLow = legits.filter((l) => levelOf(l.text) === 'low').length;
  const falseAlarms = legits.length - legitLow;
  const precision = scamFlagged / (scamFlagged + falseAlarms);

  const pct = (a: number, b: number) => `${((100 * a) / b).toFixed(0)}%`;
  const lines = [
    '',
    'ANALYZER ACCURACY (local rule engine, labeled fixtures)',
    '-------------------------------------------------------',
    'Scam type          | msgs | warned (med/high) | high',
    ...[...byCat.entries()]
      .sort()
      .map(
        ([cat, r]) =>
          `${cat.padEnd(18)} | ${String(r.n).padStart(4)} | ${`${r.flagged} (${pct(r.flagged, r.n)})`.padStart(17)} | ${String(r.high).padStart(4)}`,
      ),
    '-------------------------------------------------------',
    `Scams warned about:     ${scamFlagged}/${scams.length} (${pct(scamFlagged, scams.length)})`,
    `Real messages low risk: ${legitLow}/${legits.length} (${pct(legitLow, legits.length)})`,
    `False alarms:           ${falseAlarms}/${legits.length} (${pct(falseAlarms, legits.length)})`,
    `Precision of warnings:  ${(precision * 100).toFixed(0)}%`,
    'Note: these messages were written by the team while building the rules,',
    'so real-world accuracy will be lower. Re-test with new, unseen messages.',
    '',
  ];
  process.stdout.write(lines.join('\n') + '\n');
  expect(scamFlagged).toBe(scams.length);
});
