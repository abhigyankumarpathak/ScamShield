import { router } from 'expo-router';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { BigButton } from '@/components/BigButton';
import { ScreenContainer } from '@/components/ScreenContainer';
import { TrustedPersonButton } from '@/components/TrustedPersonButton';
import { isOnboardingDone } from '@/storage/onboarding';
import { useTheme } from '@/theme/useTheme';

export default function HomeScreen() {
  const { spacing, colors } = useTheme();

  // Show the welcome screens the very first time the app opens.
  useEffect(() => {
    let active = true;
    isOnboardingDone().then((done) => {
      if (active && !done) router.replace('/onboarding');
    });
    return () => {
      active = false;
    };
  }, []);

  return (
    <ScreenContainer showNav={false}>
      <View style={styles.header}>
        <AppText variant="hero">ScamShield</AppText>
        <BigButton
          label="Settings"
          icon="cog"
          variant="secondary"
          compact
          onPress={() => router.push('/settings')}
          accessibilityHint="Change text size, contrast, and your trusted person"
          style={styles.settings}
        />
      </View>
      <AppText variant="bodyLarge" color={colors.textMuted}>
        What do you need help with?
      </AppText>

      <View style={{ gap: spacing.md }}>
        <BigButton
          label="Check a message"
          icon="message-text"
          onPress={() => router.navigate('/check')}
          accessibilityHint="Paste a text or email to see if it might be a scam"
        />
        <BigButton
          label="I'm on a call right now"
          icon="phone-alert"
          variant="danger"
          onPress={() => router.push('/on-a-call')}
          accessibilityHint="Answer quick questions about the call you are on"
        />
        <BigButton
          label="Learn about scams"
          icon="school"
          onPress={() => router.navigate('/learn')}
          accessibilityHint="Short lessons about common scams"
        />
        <TrustedPersonButton mode="call" label="Call my trusted person" />
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 12,
  },
  settings: { alignSelf: 'auto' },
});
