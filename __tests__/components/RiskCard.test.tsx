import { render, screen } from '@testing-library/react-native';

import { DISCLAIMER, type RiskReport } from '@/analyzer/types';
import { reportToSpeech, RiskCard } from '@/components/RiskCard';

const high: RiskReport = {
  level: 'high',
  redFlags: [
    {
      id: 'gift_card_payment',
      plainEnglish: 'They want you to pay with gift cards. Real companies never do this.',
    },
  ],
  nextStep: 'Do not reply. Call your trusted person.',
  source: 'rules',
  disclaimer: DISCLAIMER,
};

describe('RiskCard', () => {
  it('shows the level as a word (not just color), flags, next step, and disclaimer', async () => {
    await render(<RiskCard report={high} />);
    expect(screen.getByText('High risk')).toBeTruthy();
    expect(screen.getByText(high.redFlags[0].plainEnglish)).toBeTruthy();
    expect(screen.getByTestId('next-step')).toHaveTextContent(high.nextStep);
    expect(screen.getByText(DISCLAIMER)).toBeTruthy();
  });

  it('low risk copy never says "safe"', async () => {
    await render(<RiskCard report={{ ...high, level: 'low', redFlags: [] }} />);
    expect(screen.getByText('Low risk')).toBeTruthy();
    expect(screen.queryByText(/\bsafe\b/i)).toBeNull();
  });

  it('builds a read-aloud version with every part', () => {
    const text = reportToSpeech(high);
    expect(text).toContain('High risk');
    expect(text).toContain('gift cards');
    expect(text).toContain(high.nextStep);
    expect(text).toContain(DISCLAIMER);
  });
});
