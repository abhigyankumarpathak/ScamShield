import { useMemo } from 'react';

import { useSettings } from '@/context/SettingsContext';

import { highContrastPalette, standardPalette, type Palette } from './colors';
import { maxContentWidth, radius, spacing, tapTarget } from './spacing';
import { fontSizes, lineHeightRatio, type FontVariant } from './typography';

export interface Theme {
  colors: Palette;
  fonts: Record<FontVariant, { fontSize: number; lineHeight: number }>;
  spacing: typeof spacing;
  tapTarget: typeof tapTarget;
  radius: typeof radius;
  maxContentWidth: number;
  highContrast: boolean;
}

export function useTheme(): Theme {
  const { settings } = useSettings();
  const { textScale, highContrast } = settings;

  return useMemo(() => {
    const fonts = {} as Theme['fonts'];
    (Object.keys(fontSizes) as FontVariant[]).forEach((key) => {
      const size = Math.round(fontSizes[key] * textScale);
      fonts[key] = { fontSize: size, lineHeight: Math.round(size * lineHeightRatio) };
    });
    return {
      colors: highContrast ? highContrastPalette : standardPalette,
      fonts,
      spacing,
      tapTarget,
      radius,
      maxContentWidth,
      highContrast,
    };
  }, [textScale, highContrast]);
}
