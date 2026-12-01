import { fireEvent, render, screen } from '@testing-library/react-native';

import checklist from '@/content/call-checklist.json';

import OnACallScreen from '../../app/on-a-call';

jest.mock('expo-router', () => ({
  router: { push: jest.fn(), back: jest.fn(), replace: jest.fn(), dismissTo: jest.fn(), canGoBack: () => true },
}));
jest.mock('expo-speech', () => ({ speak: jest.fn(), stop: jest.fn(() => Promise.resolve()) }));

const q = checklist.questions;

describe('On a call checklist', () => {
  it('asks one question at a time', async () => {
    await render(<OnACallScreen />);
    expect(screen.getByText(q[0].question)).toBeTruthy();
    expect(screen.queryByText(q[1].question)).toBeNull();
    expect(screen.getByText(`Question 1 of ${q.length}`)).toBeTruthy();
  });

  it('any "yes" shows the HANG UP screen with what to say', async () => {
    await render(<OnACallScreen />);
    await fireEvent.press(screen.getByRole('button', { name: `No. ${q[0].question}` }));
    await fireEvent.press(screen.getByRole('button', { name: `Yes. ${q[1].question}` }));

    expect(screen.getByText('HANG UP.')).toBeTruthy();
    expect(screen.getByText('This is a scam pattern.')).toBeTruthy();
    expect(screen.getByText(q[1].why)).toBeTruthy();
    expect(screen.getByText(/official number/)).toBeTruthy();
    // No trusted person saved yet -> offers to add one.
    expect(screen.getByRole('button', { name: 'Add my trusted person' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Home' })).toBeTruthy();
  });

  it('all "no" gives calm guidance and never says "safe"', async () => {
    await render(<OnACallScreen />);
    for (const question of q) {
      await fireEvent.press(screen.getByRole('button', { name: `No. ${question.question}` }));
    }
    expect(screen.getByText(checklist.noFlags.title)).toBeTruthy();
    expect(screen.queryByText(/\bsafe\b/i)).toBeNull();
  });

  it('can go back one question', async () => {
    await render(<OnACallScreen />);
    await fireEvent.press(screen.getByRole('button', { name: `No. ${q[0].question}` }));
    await fireEvent.press(screen.getByRole('button', { name: 'Previous question' }));
    expect(screen.getByText(q[0].question)).toBeTruthy();
  });

  it('checklist copy never says "safe"', () => {
    expect(JSON.stringify(checklist)).not.toMatch(/\bsafe\b/i);
  });
});
