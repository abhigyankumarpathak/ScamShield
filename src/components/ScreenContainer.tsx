import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useTheme } from '@/theme/useTheme';

import { AppText } from './AppText';
import { Icon, type IconName } from './Icon';

interface ScreenContainerProps {
  title?: string;
  children: ReactNode;
  // Only the Home screen turns this off (it already is Home).
  showNav?: boolean;
  scroll?: boolean;
  backgroundColor?: string;
}

export function goBackOrHome() {
  if (router.canGoBack()) {
    router.back();
  } else {
    router.replace('/');
  }
}

export function goHome() {
  router.dismissTo('/');
}

function NavButton({
  label,
  icon,
  onPress,
  hint,
}: {
  label: string;
  icon: IconName;
  onPress: () => void;
  hint: string;
}) {
  const { colors, tapTarget, radius, spacing } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={hint}
      style={({ pressed }) => [
        styles.navButton,
        {
          minHeight: tapTarget.min,
          minWidth: tapTarget.min * 2,
          borderColor: colors.border,
          borderRadius: radius.sm,
          paddingHorizontal: spacing.md,
          gap: spacing.xs,
          backgroundColor: colors.background,
          opacity: pressed ? 0.7 : 1,
        },
      ]}>
      <Icon name={icon} color={colors.text} size={28} />
      <AppText bold>{label}</AppText>
    </Pressable>
  );
}

export function ScreenContainer({
  title,
  children,
  showNav = true,
  scroll = true,
  backgroundColor,
}: ScreenContainerProps) {
  const theme = useTheme();
  const bg = backgroundColor ?? theme.colors.background;

  const content = (
    <View style={[styles.inner, { maxWidth: theme.maxContentWidth, gap: theme.spacing.lg }]}>
      {showNav ? (
        <View style={[styles.navRow, { gap: theme.spacing.sm }]}>
          <NavButton
            label="Back"
            icon="arrow-left"
            onPress={goBackOrHome}
            hint="Goes to the screen before this one"
          />
          <NavButton
            label="Home"
            icon="home"
            onPress={goHome}
            hint="Goes to the main screen"
          />
        </View>
      ) : null}
      {title ? <AppText variant="title">{title}</AppText> : null}
      {children}
    </View>
  );

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: bg }]} edges={['top', 'left', 'right']}>
      {scroll ? (
        <ScrollView
          contentContainerStyle={[styles.scrollContent, { padding: theme.spacing.lg }]}
          keyboardShouldPersistTaps="handled">
          {content}
        </ScrollView>
      ) : (
        <View style={[styles.scrollContent, styles.fill, { padding: theme.spacing.lg }]}>
          {content}
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  fill: { flex: 1 },
  scrollContent: { flexGrow: 1, alignItems: 'center' },
  inner: { width: '100%', flexGrow: 1 },
  navRow: { flexDirection: 'row', justifyContent: 'space-between' },
  navButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
  },
});
