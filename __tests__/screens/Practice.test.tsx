import AsyncStorage from '@react-native-async-storage/async-storage';
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';

import { analyzeWithRules } from '@/analyzer/ruleEngine';
import { pickRound, practiceMessages, ROUND_SIZE } from '@/content/practice';
import { beforeAfterLessons, getPracticeStats } from '@/storage/practiceStats';

import PracticeScreen from '../../app/(tabs)/practice';

jest.mock('expo-router', () => {
  const { useEffect } = jest.requireActual('react');
  return {
    router: { push: jest.fn(), back: jest.fn(), canGoBack: () => true },
    useFocusEffect: (cb: () => void) => useEffect(cb, [cb]),
  };
});
jest.mock('expo-speech', () => ({ speak: jest.fn(), stop: jest.fn(() => Promise.resolve()) }));

describe('practice content', () => {
  it('has enough labeled messages for varied rounds, balanced scam/real', () => {
    expect(practiceMessages.length).toBeGreaterThanOrEqual(20);
    const scams = practiceMessages.filter((m) => m.isScam).length;
    expect(scams).toBeGreaterThanOrEqual(8);
    expect(practiceMessages.length - scams).toBeGreaterThanOrEqual(8);
    expect(JSON.stringify(practiceMessages)).not.toMatch(/\bsafe\b/i);
  });

  it('picks 10 different messages per round', () => {
    const round = pickRound();
    expect(round).toHaveLength(ROUND_SIZE);
    expect(new Set(round.map((m) => m.id)).size).toBe(ROUND_SIZE);
  });

  it('compares scores before and after lessons', () => {
    const result = beforeAfterLessons([
      { score: 5, total: 10, lessonsDone: 0, playedAt: '' },
      { score: 9, total: 10, lessonsDone: 3, playedAt: '' },
    ]);
    expect(result.before).toBeCloseTo(0.5);
    expect(result.after).toBeCloseTo(0.9);
  });
});

describe('Practice screen', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
  });

  it('plays a full round, explains each answer, and saves the score', async () => {
    await render(<PracticeScreen />);
    await fireEvent.press(screen.getByRole('button', { name: 'Start practicing' }));

    for (let i = 0; i < ROUND_SIZE; i++) {
      // Always answer "Scam" - we just need to finish the round.
      await fireEvent.press(screen.getByRole('button', { name: 'This is a scam' }));
      expect(screen.getByText(/This one is (a scam|real)\./)).toBeTruthy();
      const nextName = i === ROUND_SIZE - 1 ? 'See my score' : 'Next message';
      await fireEvent.press(screen.getByRole('button', { name: nextName }));
    }

    expect(await screen.findByText('Round finished!')).toBeTruthy();
    await waitFor(async () => {
      const stats = await getPracticeStats();
      expect(stats.roundsPlayed).toBe(1);
      expect(stats.rounds[0]).toMatchObject({ total: 10, lessonsDone: 0 });
    });
  });
});

describe('practice labels agree with the analyzer', () => {
  it.each(practiceMessages.map((m) => [m.id, m] as const))('%s', (_id, m) => {
    const level = analyzeWithRules(m.text).level;
    expect({ id: m.id, warned: level !== 'low' }).toEqual({ id: m.id, warned: m.isScam });
  });
});
