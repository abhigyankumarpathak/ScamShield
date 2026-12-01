import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { useTheme } from '@/theme/useTheme';

import { AppText } from './AppText';
import { Icon, type IconName } from './Icon';

export type BigButtonVariant = 'primary' | 'secondary' | 'danger';

interface BigButtonProps {
  label: string;
  onPress: () => void;
  icon?: IconName;
  variant?: BigButtonVariant;
  accessibilityLabel?: string;
  accessibilityHint?: string;
  disabled?: boolean;
  compact?: boolean; // 56pt tall instead of 76pt, for secondary rows
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

export function BigButton({
  label,
  onPress,
  icon,
  variant = 'primary',
  accessibilityLabel,
  accessibilityHint,
  disabled,
  compact,
  style,
  testID,
}: BigButtonProps) {
  const { colors, tapTarget, radius, spacing } = useTheme();

  const palette = {
    primary: { bg: colors.primary, fg: colors.onPrimary, border: colors.primary },
    secondary: { bg: colors.secondary, fg: colors.onSecondary, border: colors.onSecondary },
    danger: { bg: colors.danger, fg: colors.onDanger, border: colors.danger },
  }[variant];

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: !!disabled }}
      testID={testID}
      style={({ pressed }) => [
        styles.base,
        {
          minHeight: compact ? tapTarget.min : tapTarget.big,
          backgroundColor: palette.bg,
          borderColor: palette.border,
          borderRadius: radius.md,
          paddingHorizontal: spacing.lg,
          paddingVertical: spacing.sm,
          opacity: disabled ? 0.5 : pressed ? 0.8 : 1,
        },
        style,
      ]}>
      <View style={[styles.row, { gap: spacing.md }]}>
        {icon ? <Icon name={icon} color={palette.fg} size={compact ? 28 : 34} /> : null}
        <AppText variant="button" bold color={palette.fg} style={styles.label}>
          {label}
        </AppText>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    borderWidth: 3,
    justifyContent: 'center',
    alignSelf: 'stretch',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  label: {
    flexShrink: 1,
  },
});
