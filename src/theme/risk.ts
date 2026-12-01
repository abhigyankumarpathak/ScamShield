import type { RiskLevel } from '@/analyzer/types';

// Risk is never shown by color alone: each level always has an icon
// and a word, so it still works for colorblind users and screen readers.
export interface RiskStyle {
  word: string;
  detail: string;
  headline: string; // word + detail, used for screen readers and read-aloud
  icon: 'alert-octagon' | 'alert' | 'information';
  background: string;
  foreground: string;
}

export const riskStyles: Record<RiskLevel, RiskStyle> = {
  high: {
    word: 'High risk',
    detail: 'This looks like a scam.',
    headline: 'High risk. This looks like a scam.',
    icon: 'alert-octagon',
    background: '#A50E1E',
    foreground: '#FFFFFF',
  },
  medium: {
    word: 'Medium risk',
    detail: 'Be careful with this one.',
    headline: 'Medium risk. Be careful with this one.',
    icon: 'alert',
    background: '#7A4100',
    foreground: '#FFFFFF',
  },
  low: {
    word: 'Low risk',
    detail: 'But still never share codes or send money.',
    headline: 'Low risk — but still never share codes or send money.',
    icon: 'information',
    background: '#1E5E2A',
    foreground: '#FFFFFF',
  },
};
