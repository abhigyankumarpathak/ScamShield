import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { AppText } from '@/components/AppText';
import { BigButton } from '@/components/BigButton';
import { Icon } from '@/components/Icon';
import { ScreenContainer } from '@/components/ScreenContainer';
import { TrustedPersonForm } from '@/components/TrustedPersonForm';
import { markOnboardingDone } from '@/storage/onboarding';
import { useTheme } from '@/theme/useTheme';

// First-launch welcome. Every step can be skipped.
export default function OnboardingScreen() {
  const { spacing, colors } = useTheme();
  const [step, setStep] = useState<'welcome' | 'person' | 'done'>('welcome');

  const finish = async () => {
    await markOnboardingDone();
    router.replace('/');
  };

  if (step === 'welcome') {
    return (
      <ScreenContainer showNav={false}>
        <View style={{ alignItems: 'center', gap: spacing.sm }}>
          <Icon name="shield-check" color={colors.primary} size={96} />
          <AppText variant="hero" center>
            Welcome to ScamShield
          </AppText>
        </View>
        <AppText variant="bodyLarge">
          ScamShield helps you spot scams in texts, emails, and phone calls.
        </AppText>
        <AppText variant="bodyLarge">
          Scammers are professionals. Anyone can be fooled. This app helps you slow down and check.
        </AppText>
        <AppText color={colors.textMuted}>Messages you check stay on this phone.</AppText>
        <View style={{ gap: spacing.sm }}>
          <BigButton label="Next" icon="arrow-right" onPress={() => setStep('person')} />
          <BigButton label="Skip setup" variant="secondary" compact onPress={finish} />
        </View>
      </ScreenContainer>
    );
  }

  if (step === 'person') {
    return (
      <ScreenContainer showNav={false} title="Who do you trust?">
        <AppText variant="bodyLarge">
          Add one person you can call with one tap when something feels wrong.
        </AppText>
        <TrustedPersonForm onSaved={() => setStep('done')} saveLabel="Save and continue" />
        <BigButton label="Skip for now" variant="secondary" compact onPress={finish} />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer showNav={false} title="You're all set!">
      <AppText variant="bodyLarge">
        You can change your trusted person any time in Settings.
      </AppText>
      <BigButton label="Go to the Home screen" icon="home" onPress={finish} />
    </ScreenContainer>
  );
}
