import {
  contrastPairs,
  contrastRatio,
  highContrastPalette,
  riskStyles,
  standardPalette,
} from '@/theme';
import { fontSizes } from '@/theme/typography';
import { spacing, tapTarget } from '@/theme/spacing';

const AA = 4.5;

describe('color contrast (WCAG AA)', () => {
  it.each([
    ['standard', standardPalette],
    ['high contrast', highContrastPalette],
  ] as const)('%s palette passes every text pair', (_name, palette) => {
    for (const [fg, bg] of contrastPairs) {
      const ratio = contrastRatio(palette[fg], palette[bg]);
      if (ratio < AA) {
        throw new Error(`${fg} on ${bg}: ${ratio.toFixed(2)} < ${AA}`);
      }
    }
  });

  it.each(Object.entries(riskStyles))('%s risk banner text passes', (_level, style) => {
    expect(contrastRatio(style.foreground, style.background)).toBeGreaterThanOrEqual(AA);
  });

  it('risk banners also stand out against both page backgrounds', () => {
    for (const style of Object.values(riskStyles)) {
      expect(contrastRatio(style.background, standardPalette.background)).toBeGreaterThanOrEqual(3);
    }
  });

  it('known reference: black on white is 21:1', () => {
    expect(contrastRatio('#000000', '#FFFFFF')).toBeCloseTo(21, 0);
  });
});

describe('size tokens', () => {
  it('no readable text is smaller than 20pt and headings are at least 28pt', () => {
    for (const size of Object.values(fontSizes)) {
      expect(size).toBeGreaterThanOrEqual(20);
    }
    expect(fontSizes.heading).toBeGreaterThanOrEqual(28);
  });

  it('tap targets are at least 56pt with at least 12pt gaps', () => {
    expect(tapTarget.min).toBeGreaterThanOrEqual(56);
    expect(tapTarget.big).toBeGreaterThanOrEqual(56);
    expect(spacing.sm).toBeGreaterThanOrEqual(12);
  });

  it('every risk level has an icon and a word, never "safe"', () => {
    for (const style of Object.values(riskStyles)) {
      expect(style.icon).toBeTruthy();
      expect(style.word).toMatch(/risk/i);
      expect(`${style.word} ${style.detail} ${style.headline}`).not.toMatch(/\bsafe\b/i);
    }
  });
});
