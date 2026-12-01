// Base sizes in points. Nothing a user reads goes below 20.
// The OS font-size setting still applies on top of these (we never
// turn off allowFontScaling), and Settings can add an extra boost.
export const fontSizes = {
  body: 20,
  bodyLarge: 22,
  button: 22,
  heading: 28,
  title: 34,
  hero: 40,
} as const;

export type FontVariant = keyof typeof fontSizes;

export const lineHeightRatio = 1.4;

export const textScaleOptions = [
  { value: 1, label: 'Normal' },
  { value: 1.15, label: 'Large' },
  { value: 1.3, label: 'Larger' },
  { value: 1.5, label: 'Largest' },
] as const;

export type TextScale = (typeof textScaleOptions)[number]['value'];
