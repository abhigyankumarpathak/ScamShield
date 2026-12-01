import callChecklist from '@/content/call-checklist.json';
import { lessons, lessonToSpeech } from '@/content/lessons';

// Numbers like "45%" or "3 million" would need a source in resources.json.
const STATISTIC = /\d+\s?%|\bpercent\b|\bmillion\b|\bbillion\b|\bthousands of\b/i;
const JARGON = /\b(phishing|smishing|vishing|malware|credentials?|authenticat\w*|spoof\w*|URL|domain)\b/i;

describe('lessons.json', () => {
  it('has the 9 scam types from the plan', () => {
    expect(lessons.map((l) => l.id)).toEqual([
      'family-emergency',
      'government',
      'tech-support',
      'bank-payment-app',
      'delivery',
      'prize',
      'romance',
      'investment',
      'voice-clone',
    ]);
  });

  it.each(lessons.map((l) => [l.id, l] as const))('%s has every part a lesson needs', (_id, l) => {
    expect(l.title.length).toBeGreaterThan(3);
    expect(l.summary.split(/(?<=\.)\s/).length).toBe(1); // one sentence
    expect(l.example.text.length).toBeGreaterThan(20);
    expect(l.redFlags.length).toBeGreaterThanOrEqual(3);
    expect(l.redFlags.length).toBeLessThanOrEqual(5);
    expect(l.whatToDo.length).toBeGreaterThanOrEqual(2);
    expect(l.quiz).toHaveLength(3);
    for (const q of l.quiz) {
      expect(q.options.length).toBeGreaterThanOrEqual(2);
      expect(q.answer).toBeGreaterThanOrEqual(0);
      expect(q.answer).toBeLessThan(q.options.length);
      expect(q.explanation.length).toBeGreaterThan(10);
    }
  });

  it.each(lessons.map((l) => [l.id, l] as const))('%s is short enough to read in about 3 minutes', (_id, l) => {
    // ~130 words a minute read aloud slowly.
    const words = lessonToSpeech(l).split(/\s+/).length;
    expect(words).toBeLessThanOrEqual(390);
  });

  it('has no made-up statistics, no jargon, and never calls anything "safe"', () => {
    const text = JSON.stringify(lessons);
    expect(text).not.toMatch(STATISTIC);
    expect(text).not.toMatch(JARGON);
    expect(text).not.toMatch(/\bsafe\b/i);
  });
});

describe('call-checklist.json', () => {
  it('has short yes/no questions, each with a reason', () => {
    expect(callChecklist.questions.length).toBeGreaterThanOrEqual(5);
    for (const q of callChecklist.questions) {
      expect(q.question.endsWith('?')).toBe(true);
      expect(q.why.length).toBeGreaterThan(10);
    }
    expect(JSON.stringify(callChecklist)).not.toMatch(STATISTIC);
  });
});
