import { fireEvent, render, screen } from '@testing-library/react-native';

import { BigButton } from '@/components/BigButton';

describe('BigButton', () => {
  it('is announced as a button with its label and calls onPress', async () => {
    const onPress = jest.fn();
    await render(<BigButton label="Check it" onPress={onPress} />);

    const button = screen.getByRole('button', { name: 'Check it' });
    await fireEvent.press(button);
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('is at least 56pt tall even in compact mode', async () => {
    await render(<BigButton label="Small" compact onPress={() => {}} />);
    const button = screen.getByRole('button', { name: 'Small' });
    const flat = [button.props.style].flat(Infinity).reduce(
      (acc: Record<string, unknown>, s: unknown) => ({ ...acc, ...(s as object) }),
      {},
    );
    expect(flat.minHeight).toBeGreaterThanOrEqual(56);
  });

  it('does not fire when disabled', async () => {
    const onPress = jest.fn();
    await render(<BigButton label="Nope" disabled onPress={onPress} />);
    await fireEvent.press(screen.getByRole('button', { name: 'Nope' }));
    expect(onPress).not.toHaveBeenCalled();
  });
});
