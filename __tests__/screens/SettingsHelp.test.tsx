import AsyncStorage from '@react-native-async-storage/async-storage';
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';

import { SettingsProvider } from '@/context/SettingsContext';
import { TrustedPersonProvider } from '@/context/TrustedPersonContext';
import resources from '@/content/resources.json';
import { addToHistory, getHistory } from '@/storage/history';
import { StorageKeys } from '@/storage/keys';

import HelpScreen from '../../app/(tabs)/help';
import SettingsScreen from '../../app/settings';

jest.mock('expo-router', () => {
  const { useEffect } = jest.requireActual('react');
  return {
    router: { push: jest.fn(), back: jest.fn(), canGoBack: () => true },
    useFocusEffect: (cb: () => void) => useEffect(cb, [cb]),
  };
});
jest.mock('expo-speech', () => ({ speak: jest.fn(), stop: jest.fn(() => Promise.resolve()) }));

const wrap = (ui: React.ReactElement) => (
  <SettingsProvider>
    <TrustedPersonProvider>{ui}</TrustedPersonProvider>
  </SettingsProvider>
);

describe('Settings', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
  });

  it('history is off by default', async () => {
    await render(wrap(<SettingsScreen />));
    expect(
      screen.getByRole('switch', { name: 'Keep history of checks on this phone' }),
    ).not.toBeChecked();
  });

  it('saves text size and high contrast choices', async () => {
    await render(wrap(<SettingsScreen />));
    await fireEvent.press(screen.getByRole('radio', { name: 'Largest' }));
    await fireEvent.press(screen.getByRole('switch', { name: 'High contrast' }));
    await waitFor(async () => {
      const saved = JSON.parse((await AsyncStorage.getItem(StorageKeys.settings))!);
      expect(saved).toMatchObject({ textScale: 1.5, highContrast: true });
    });
  });

  it('turning history off deletes saved checks', async () => {
    await AsyncStorage.setItem(StorageKeys.settings, JSON.stringify({ keepHistory: true }));
    await addToHistory({ text: 'test msg', level: 'high', checkedAt: '2026-11-30T00:00:00Z' });
    await render(wrap(<SettingsScreen />));
    const toggle = await screen.findByRole('switch', { name: 'Keep history of checks on this phone' });
    await waitFor(() => expect(toggle).toBeChecked());
    await fireEvent.press(toggle);
    await waitFor(async () => expect(await getHistory()).toEqual([]));
  });
});

describe('Help', () => {
  it('lists every reporting resource and what to do if you paid', async () => {
    await render(wrap(<HelpScreen />));
    for (const r of resources.resources) {
      expect(screen.getByRole('header', { name: r.name })).toBeTruthy();
    }
    expect(screen.getByText(resources.ifYouPaid[0])).toBeTruthy();
  });
});

describe('resources.json', () => {
  it('every resource has a verified flag, and anything with a link or number has a source', () => {
    for (const r of resources.resources) {
      expect(typeof r.verified).toBe('boolean');
      if (r.phone || r.url) expect(r.source).toMatch(/^https:\/\//);
    }
  });

  it('every statistic has a source URL', () => {
    for (const s of resources.statistics as { source?: string }[]) {
      expect(s.source).toMatch(/^https:\/\//);
    }
  });
});
