import { fireEvent, render, screen } from '@testing-library/react-native';
import { router } from 'expo-router';

import HomeScreen from '../../app/(tabs)/index';

jest.mock('expo-router', () => ({
  router: { push: jest.fn(), navigate: jest.fn() },
}));

describe('Home screen', () => {
  it('shows the four main buttons', async () => {
    await render(<HomeScreen />);
    for (const name of [
      'Check a message',
      "I'm on a call right now",
      'Learn about scams',
      'Call my trusted person',
    ]) {
      expect(screen.getByRole('button', { name })).toBeTruthy();
    }
  });

  it('opens the call checklist', async () => {
    await render(<HomeScreen />);
    await fireEvent.press(screen.getByRole('button', { name: "I'm on a call right now" }));
    expect(router.push).toHaveBeenCalledWith('/on-a-call');
  });
});
