export const spacing = {
  xs: 8,
  sm: 12, // minimum gap between two tappable things
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
} as const;

// Minimum tap target is 56x56. Main buttons are taller than that.
export const tapTarget = {
  min: 56,
  big: 76,
} as const;

export const radius = {
  sm: 8,
  md: 14,
  lg: 20,
} as const;

// Keeps lines readable on tablets and desktop browsers.
export const maxContentWidth = 720;
