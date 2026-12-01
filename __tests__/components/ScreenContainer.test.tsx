import { fireEvent, render, screen } from '@testing-library/react-native';
import { router } from 'expo-router';

import { AppText } from '@/components/AppText';
import { ScreenContainer } from '@/components/ScreenContainer';

jest.mock('expo-router', () => ({
  router: {
    canGoBack: jest.fn(() => false),
    back: jest.fn(),
    replace: jest.fn(),
    dismissTo: jest.fn(),
  },
}));

describe('ScreenContainer', () => {
  beforeEach(() => jest.clearAllMocks());

  it('always shows Back and Home buttons and a heading', async () => {
    await render(
      <ScreenContainer title="Test screen">
        <AppText>Body</AppText>
      </ScreenContainer>,
    );
    expect(screen.getByRole('button', { name: 'Back' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Home' })).toBeTruthy();
    expect(screen.getByRole('header', { name: 'Test screen' })).toBeTruthy();
  });

  it('Back goes Home when there is no history', async () => {
    await render(<ScreenContainer title="X">{null}</ScreenContainer>);
    await fireEvent.press(screen.getByRole('button', { name: 'Back' }));
    expect(router.replace).toHaveBeenCalledWith('/');
  });

  it('Home returns to the main screen', async () => {
    await render(<ScreenContainer title="X">{null}</ScreenContainer>);
    await fireEvent.press(screen.getByRole('button', { name: 'Home' }));
    expect(router.dismissTo).toHaveBeenCalledWith('/');
  });

  it('can hide nav on the Home screen itself', async () => {
    await render(<ScreenContainer showNav={false}>{null}</ScreenContainer>);
    expect(screen.queryByRole('button', { name: 'Back' })).toBeNull();
  });
});
