// Every text/background pair here is checked for WCAG AA (4.5:1) in
// __tests__/theme-contrast.test.ts. Change a color -> run the tests.

export interface Palette {
  background: string;
  surface: string;
  text: string;
  textMuted: string;
  border: string;
  primary: string;
  onPrimary: string;
  secondary: string;
  onSecondary: string;
  danger: string;
  onDanger: string;
  focus: string;
  tabBar: string;
  tabActive: string;
  tabInactive: string;
}

export const standardPalette: Palette = {
  background: '#FFFFFF',
  surface: '#EEF2F7',
  text: '#14171A',
  textMuted: '#3F4650',
  border: '#5A6270',
  primary: '#0B3D91',
  onPrimary: '#FFFFFF',
  secondary: '#FFFFFF',
  onSecondary: '#0B3D91',
  danger: '#A50E1E',
  onDanger: '#FFFFFF',
  focus: '#0B3D91',
  tabBar: '#FFFFFF',
  tabActive: '#0B3D91',
  tabInactive: '#3F4650',
};

// For users who need stronger contrast (turned on in Settings).
export const highContrastPalette: Palette = {
  background: '#000000',
  surface: '#1A1A1A',
  text: '#FFFFFF',
  textMuted: '#E6E6E6',
  border: '#FFFFFF',
  primary: '#FFD400',
  onPrimary: '#000000',
  secondary: '#000000',
  onSecondary: '#FFFFFF',
  danger: '#FF6B6B',
  onDanger: '#000000',
  focus: '#FFD400',
  tabBar: '#000000',
  tabActive: '#FFD400',
  tabInactive: '#FFFFFF',
};

// Pairs that must pass AA, as [foreground key, background key].
export const contrastPairs: [keyof Palette, keyof Palette][] = [
  ['text', 'background'],
  ['text', 'surface'],
  ['textMuted', 'background'],
  ['textMuted', 'surface'],
  ['onPrimary', 'primary'],
  ['onSecondary', 'secondary'],
  ['onDanger', 'danger'],
  ['tabActive', 'tabBar'],
  ['tabInactive', 'tabBar'],
  ['primary', 'background'],
];
