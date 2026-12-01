import AsyncStorage from '@react-native-async-storage/async-storage';
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { router } from 'expo-router';

import { TrustedPersonProvider } from '@/context/TrustedPersonContext';
import { StorageKeys } from '@/storage/keys';
import { isOnboardingDone } from '@/storage/onboarding';

import OnboardingScreen from '../../app/onboarding';
import TrustedPersonScreen from '../../app/trusted-person';

jest.mock('expo-router', () => ({
  router: { push: jest.fn(), replace: jest.fn(), back: jest.fn(), dismissTo: jest.fn(), canGoBack: () => true },
}));

const wrap = (ui: React.ReactElement) => <TrustedPersonProvider>{ui}</TrustedPersonProvider>;

describe('Trusted person screen', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
    jest.clearAllMocks();
  });

  it('checks the name and phone before saving', async () => {
    await render(wrap(<TrustedPersonScreen />));
    await fireEvent.press(screen.getByRole('button', { name: 'Save my trusted person' }));
    expect(screen.getByText('Please type their name.')).toBeTruthy();

    await fireEvent.changeText(screen.getByLabelText('Their name'), 'Maria');
    await fireEvent.changeText(screen.getByLabelText('Their phone number'), '12');
    await fireEvent.press(screen.getByRole('button', { name: 'Save my trusted person' }));
    expect(screen.getByText(/check the phone number/)).toBeTruthy();
  });

  it('saves on this phone only and goes back', async () => {
    await render(wrap(<TrustedPersonScreen />));
    await fireEvent.changeText(screen.getByLabelText('Their name'), 'Maria');
    await fireEvent.changeText(screen.getByLabelText('Their phone number'), '555-010-0199');
    await fireEvent.press(screen.getByRole('button', { name: 'Save my trusted person' }));

    await waitFor(async () => {
      const saved = await AsyncStorage.getItem(StorageKeys.trustedPerson);
      expect(JSON.parse(saved!)).toEqual({ name: 'Maria', phone: '555-010-0199' });
    });
    expect(router.back).toHaveBeenCalled();
  });

  it('asks before removing, inline (no pop-up)', async () => {
    await AsyncStorage.setItem(StorageKeys.trustedPerson, JSON.stringify({ name: 'Maria', phone: '5550100199' }));
    await render(wrap(<TrustedPersonScreen />));
    await fireEvent.press(await screen.findByRole('button', { name: 'Remove this person' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Yes, remove Maria' }));
    await waitFor(async () => expect(await AsyncStorage.getItem(StorageKeys.trustedPerson)).toBeNull());
  });
});

describe('Onboarding', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
    jest.clearAllMocks();
  });

  it('can be skipped right away', async () => {
    await render(wrap(<OnboardingScreen />));
    await fireEvent.press(screen.getByRole('button', { name: 'Skip setup' }));
    await waitFor(async () => expect(await isOnboardingDone()).toBe(true));
    expect(router.replace).toHaveBeenCalledWith('/');
  });

  it('walks through adding a trusted person', async () => {
    await render(wrap(<OnboardingScreen />));
    await fireEvent.press(screen.getByRole('button', { name: 'Next' }));
    await fireEvent.changeText(screen.getByLabelText('Their name'), 'Sam');
    await fireEvent.changeText(screen.getByLabelText('Their phone number'), '555 010 0123');
    await fireEvent.press(screen.getByRole('button', { name: 'Save and continue' }));
    await fireEvent.press(await screen.findByRole('button', { name: 'Go to the Home screen' }));
    await waitFor(async () => expect(await isOnboardingDone()).toBe(true));
  });
});
