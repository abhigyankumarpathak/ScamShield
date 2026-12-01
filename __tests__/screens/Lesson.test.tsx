import AsyncStorage from '@react-native-async-storage/async-storage';
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';

import { getLesson } from '@/content/lessons';
import { getLessonProgress } from '@/storage/progress';

import LearnScreen from '../../app/(tabs)/learn';
import LessonScreen from '../../app/lesson/[id]';

const mockParams = { id: 'delivery' };
jest.mock('expo-router', () => {
  const { useEffect } = jest.requireActual('react');
  return {
    router: { push: jest.fn(), navigate: jest.fn(), back: jest.fn(), canGoBack: () => true },
    useLocalSearchParams: () => mockParams,
    useFocusEffect: (cb: () => void) => useEffect(cb, [cb]),
  };
});
jest.mock('expo-speech', () => ({ speak: jest.fn(), stop: jest.fn(() => Promise.resolve()) }));

const lesson = getLesson('delivery')!;

describe('Lesson screen', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
  });

  it('shows the lesson with read-aloud and a quiz button', async () => {
    await render(<LessonScreen />);
    expect(screen.getByRole('header', { name: lesson.title })).toBeTruthy();
    expect(screen.getByText(lesson.redFlags[0])).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Read this lesson to me' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Back' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Home' })).toBeTruthy();
  });

  it('gives gentle feedback, then saves progress at the end', async () => {
    await render(<LessonScreen />);
    await fireEvent.press(screen.getByRole('button', { name: 'Take the 3-question quiz' }));

    // Q1: pick the wrong answer on purpose.
    const q1 = lesson.quiz[0];
    const wrong = q1.options.find((_, i) => i !== q1.answer)!;
    await fireEvent.press(screen.getByRole('button', { name: wrong }));
    expect(screen.getByText(/Good try/)).toBeTruthy();
    expect(screen.getByText(q1.explanation)).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Next question' }));

    // Q2 and Q3: right answers.
    for (const q of lesson.quiz.slice(1)) {
      await fireEvent.press(screen.getByRole('button', { name: q.options[q.answer] }));
      expect(screen.getByText("That's right!")).toBeTruthy();
      await fireEvent.press(
        screen.getByRole('button', { name: q === lesson.quiz[2] ? 'See my result' : 'Next question' }),
      );
    }

    expect(screen.getByText('You got 2 of 3 right.')).toBeTruthy();
    await waitFor(async () => {
      const progress = await getLessonProgress();
      expect(progress.delivery).toMatchObject({ completed: true, bestScore: 2, total: 3 });
    });
  });
});

describe('Learn tab', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
  });

  it('lists all lessons and marks finished ones', async () => {
    await AsyncStorage.setItem(
      'scamshield:lesson-progress:v1',
      JSON.stringify({ delivery: { completed: true, bestScore: 3, total: 3, completedAt: '2026-11-30' } }),
    );
    await render(<LearnScreen />);
    expect(await screen.findByText('Lessons done: 1 of 9')).toBeTruthy();
    expect(screen.getByRole('button', { name: `${lesson.title}. Done` })).toBeTruthy();
  });
});
