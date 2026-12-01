import { Text, type TextProps } from 'react-native';

import { useTheme } from '@/theme/useTheme';
import type { FontVariant } from '@/theme/typography';

interface AppTextProps extends TextProps {
  variant?: FontVariant;
  color?: string;
  bold?: boolean;
  center?: boolean;
}

// All visible text goes through this so the size boost and high-contrast
// settings apply everywhere. OS font scaling stays on (React Native default).
export function AppText({
  variant = 'body',
  color,
  bold,
  center,
  style,
  accessibilityRole,
  ...rest
}: AppTextProps) {
  const theme = useTheme();
  const isHeading = variant === 'heading' || variant === 'title' || variant === 'hero';

  return (
    <Text
      accessibilityRole={accessibilityRole ?? (isHeading ? 'header' : 'text')}
      style={[
        theme.fonts[variant],
        {
          color: color ?? theme.colors.text,
          fontWeight: bold || isHeading ? '700' : '400',
          textAlign: center ? 'center' : 'auto',
        },
        style,
      ]}
      {...rest}
    />
  );
}
