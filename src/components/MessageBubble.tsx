import { View } from 'react-native';

import { useTheme } from '@/theme/useTheme';

import { AppText } from './AppText';

// Shows an example message the way it might appear on a phone.
export function MessageBubble({ from, text }: { from: string; text: string }) {
  const { colors, spacing, radius } = useTheme();
  return (
    <View
      accessible
      accessibilityLabel={`${from}: ${text}`}
      style={{
        backgroundColor: colors.surface,
        borderColor: colors.border,
        borderWidth: 2,
        borderRadius: radius.md,
        padding: spacing.md,
        gap: spacing.xs,
      }}>
      <AppText bold color={colors.textMuted}>
        {from}
      </AppText>
      <AppText variant="bodyLarge">{text}</AppText>
    </View>
  );
}
