import { fireEvent, render, screen } from '@testing-library/react-native';
import * as Speech from 'expo-speech';

import { ReadAloudButton } from '@/components/ReadAloudButton';

jest.mock('expo-speech', () => ({
  speak: jest.fn(),
  stop: jest.fn(() => Promise.resolve()),
}));

describe('ReadAloudButton', () => {
  beforeEach(() => jest.clearAllMocks());

  it('reads the text and then offers to stop', async () => {
    await render(<ReadAloudButton text="Hello there" />);
    await fireEvent.press(screen.getByRole('button', { name: 'Read it to me' }));

    expect(Speech.speak).toHaveBeenCalledWith(
      'Hello there',
      expect.objectContaining({ rate: expect.any(Number) }),
    );
    await fireEvent.press(screen.getByRole('button', { name: 'Stop reading' }));
    expect(Speech.stop).toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'Read it to me' })).toBeTruthy();
  });
});
