import type { IconName } from '@/components/Icon';

import data from './lessons.json';

export interface QuizQuestion {
  question: string;
  options: string[];
  answer: number; // index into options
  explanation: string;
}

export interface Lesson {
  id: string;
  title: string;
  icon: IconName;
  summary: string;
  example: { from: string; text: string };
  redFlags: string[];
  whatToDo: string[];
  quiz: QuizQuestion[];
}

export const lessons = data.lessons as Lesson[];

export function getLesson(id: string): Lesson | undefined {
  return lessons.find((l) => l.id === id);
}

// Everything in the lesson as one block of text for read-aloud.
export function lessonToSpeech(lesson: Lesson): string {
  return [
    lesson.title + '.',
    lesson.summary,
    `Here is an example, from a ${lesson.example.from.toLowerCase()}: ${lesson.example.text}`,
    'Warning signs:',
    ...lesson.redFlags,
    'What to do:',
    ...lesson.whatToDo,
  ].join(' ');
}
