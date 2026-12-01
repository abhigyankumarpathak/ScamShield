import AsyncStorage from '@react-native-async-storage/async-storage';
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { router } from 'expo-router';

import { markOnboardingDone } from '@/storage/onboarding';

import HomeScreen from '../../app/(tabs)/index';

jest.mock('expo-router', () => ({
  router: { push: jest.fn(), navigate: jest.fn(), replace: jest.fn() },
}));

describe('Home screen', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
    jest.clearAllMocks();
  });

  it('shows the four main buttons', async () => {
    await markOnboardingDone();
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
    await markOnboardingDone();
    await render(<HomeScreen />);
    await fireEvent.press(screen.getByRole('button', { name: "I'm on a call right now" }));
    expect(router.push).toHaveBeenCalledWith('/on-a-call');
  });

  it('sends first-time users to the welcome screens', async () => {
    await render(<HomeScreen />);
    await waitFor(() => expect(router.replace).toHaveBeenCalledWith('/onboarding'));
  });

  it('does not show welcome screens again once done', async () => {
    await markOnboardingDone();
    await render(<HomeScreen />);
    await new Promise((r) => setTimeout(r, 0));
    expect(router.replace).not.toHaveBeenCalled();
  });

  it('asks to add a trusted person when none is saved', async () => {
    await markOnboardingDone();
    await render(<HomeScreen />);
    await fireEvent.press(screen.getByRole('button', { name: 'Call my trusted person' }));
    expect(router.push).toHaveBeenCalledWith('/trusted-person');
  });
});
