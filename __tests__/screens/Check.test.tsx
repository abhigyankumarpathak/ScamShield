import AsyncStorage from '@react-native-async-storage/async-storage';
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import * as Clipboard from 'expo-clipboard';
import { Linking } from 'react-native';

import { TrustedPersonProvider } from '@/context/TrustedPersonContext';
import { StorageKeys } from '@/storage/keys';
import { getFeedbackCounts } from '@/storage/feedback';
import { getHistory } from '@/storage/history';

import CheckScreen from '../../app/(tabs)/check';

const mockParams: Record<string, string | undefined> = {};
jest.mock('expo-router', () => ({
  router: { push: jest.fn(), navigate: jest.fn(), back: jest.fn(), canGoBack: () => false },
  useLocalSearchParams: () => mockParams,
}));
jest.mock('expo-clipboard', () => ({ getStringAsync: jest.fn() }));
jest.mock('expo-speech', () => ({ speak: jest.fn(), stop: jest.fn(() => Promise.resolve()) }));

const SCAM =
  'IRS NOTICE: A warrant for your arrest will be issued within 24 hours. Pay with gift cards now.';

async function renderCheck() {
  await render(
    <TrustedPersonProvider>
      <CheckScreen />
    </TrustedPersonProvider>,
  );
}

describe('Check a message screen', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
    jest.clearAllMocks();
    delete mockParams.text;
  });

  it('Check it is disabled until there is text', async () => {
    await renderCheck();
    const button = screen.getByRole('button', { name: 'Check it' });
    expect(button).toBeDisabled();
  });

  it('shows a high-risk result with flags, one next step, and the disclaimer', async () => {
    await renderCheck();
    await fireEvent.changeText(screen.getByLabelText('Message to check'), SCAM);
    await fireEvent.press(screen.getByRole('button', { name: 'Check it' }));

    expect(await screen.findByText('High risk')).toBeTruthy();
    expect(screen.getByText(/gift cards/i)).toBeTruthy();
    expect(screen.getByTestId('next-step')).toBeTruthy();
    expect(screen.getByText(/guide, not a guarantee/)).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Read it to me' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Back' })).toBeTruthy();
  });

  it('pastes from the clipboard with one tap', async () => {
    (Clipboard.getStringAsync as jest.Mock).mockResolvedValue('Hello from the clipboard');
    await renderCheck();
    await fireEvent.press(screen.getByRole('button', { name: 'Paste the message' }));
    await waitFor(() =>
      expect(screen.getByLabelText('Message to check')).toHaveDisplayValue('Hello from the clipboard'),
    );
  });

  it('explains gently when the clipboard is empty', async () => {
    (Clipboard.getStringAsync as jest.Mock).mockResolvedValue('');
    await renderCheck();
    await fireEvent.press(screen.getByRole('button', { name: 'Paste the message' }));
    expect(await screen.findByText(/Nothing to paste yet/)).toBeTruthy();
  });

  it('prefills text shared into the app', async () => {
    mockParams.text = 'Shared message text';
    await renderCheck();
    expect(screen.getByLabelText('Message to check')).toHaveDisplayValue('Shared message text');
  });

  it('does not keep history unless the user turns it on', async () => {
    await renderCheck();
    await fireEvent.changeText(screen.getByLabelText('Message to check'), SCAM);
    await fireEvent.press(screen.getByRole('button', { name: 'Check it' }));
    await screen.findByText('High risk');
    expect(await getHistory()).toEqual([]);
  });

  it('counts a thumbs-up without storing the message', async () => {
    await renderCheck();
    await fireEvent.changeText(screen.getByLabelText('Message to check'), SCAM);
    await fireEvent.press(screen.getByRole('button', { name: 'Check it' }));
    await fireEvent.press(await screen.findByRole('button', { name: 'Yes, this was helpful' }));
    expect(await screen.findByText(/Thank you/)).toBeTruthy();
    await waitFor(async () => expect(await getFeedbackCounts()).toEqual({ helpful: 1, notHelpful: 0 }));
    const raw = await AsyncStorage.getItem(StorageKeys.feedback);
    expect(raw).not.toContain('IRS');
  });

  it('texts the trusted person with the message when one is saved', async () => {
    await AsyncStorage.setItem(
      StorageKeys.trustedPerson,
      JSON.stringify({ name: 'Maria', phone: '(555) 010-0199' }),
    );
    const open = jest.spyOn(Linking, 'openURL').mockResolvedValue(undefined);
    await renderCheck();
    await fireEvent.changeText(screen.getByLabelText('Message to check'), SCAM);
    await fireEvent.press(screen.getByRole('button', { name: 'Check it' }));
    await fireEvent.press(await screen.findByRole('button', { name: 'Ask Maria' }));
    expect(open).toHaveBeenCalledWith(expect.stringMatching(/^sms:5550100199[?&]body=/));
  });

  it('"Check another message" clears the screen', async () => {
    await renderCheck();
    await fireEvent.changeText(screen.getByLabelText('Message to check'), SCAM);
    await fireEvent.press(screen.getByRole('button', { name: 'Check it' }));
    await fireEvent.press(await screen.findByRole('button', { name: 'Check another message' }));
    expect(screen.getByLabelText('Message to check')).toHaveDisplayValue('');
  });
});
