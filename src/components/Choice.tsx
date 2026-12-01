import { Pressable, StyleSheet, View } from 'react-native';

import { useTheme } from '@/theme/useTheme';

import { AppText } from './AppText';
import { Icon } from './Icon';

// A list of big radio buttons (pick one).
export function OptionGroup<T extends string | number>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}) {
  const { colors, spacing, radius, tapTarget } = useTheme();
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={label} style={{ gap: spacing.sm }}>
      <AppText variant="bodyLarge" bold>
        {label}
      </AppText>
      {options.map((opt) => {
        const selected = opt.value === value;
        return (
          <Pressable
            key={String(opt.value)}
            onPress={() => onChange(opt.value)}
            accessibilityRole="radio"
            accessibilityLabel={opt.label}
            accessibilityState={{ checked: selected }}
            style={({ pressed }) => [
              styles.row,
              {
                minHeight: tapTarget.min,
                gap: spacing.md,
                paddingHorizontal: spacing.md,
                borderRadius: radius.sm,
                borderWidth: selected ? 3 : 2,
                borderColor: selected ? colors.primary : colors.border,
                backgroundColor: selected ? colors.surface : colors.background,
                opacity: pressed ? 0.8 : 1,
              },
            ]}>
            <Icon
              name={selected ? 'radiobox-marked' : 'radiobox-blank'}
              color={selected ? colors.primary : colors.text}
              size={30}
            />
            <AppText bold={selected}>{opt.label}</AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

// A big on/off switch that says "On" or "Off" in words.
export function ToggleRow({
  label,
  hint,
  value,
  onChange,
}: {
  label: string;
  hint?: string;
  value: boolean;
  onChange: (value: boolean) => void;
}) {
  const { colors, spacing, radius, tapTarget } = useTheme();
  return (
    <Pressable
      onPress={() => onChange(!value)}
      accessibilityRole="switch"
      accessibilityLabel={label}
      accessibilityHint={hint}
      accessibilityState={{ checked: value }}
      style={({ pressed }) => [
        styles.row,
        {
          minHeight: tapTarget.min,
          gap: spacing.md,
          padding: spacing.md,
          borderRadius: radius.sm,
          borderWidth: 2,
          borderColor: colors.border,
          backgroundColor: colors.background,
          opacity: pressed ? 0.8 : 1,
        },
      ]}>
      <Icon
        name={value ? 'toggle-switch' : 'toggle-switch-off-outline'}
        color={value ? colors.primary : colors.text}
        size={44}
      />
      <View style={styles.flex}>
        <AppText bold>{label}</AppText>
        {hint ? <AppText color={colors.textMuted}>{hint}</AppText> : null}
      </View>
      <AppText bold>{value ? 'On' : 'Off'}</AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  flex: { flex: 1 },
});
