import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { BigButton } from '@/components/BigButton';
import { ScreenContainer } from '@/components/ScreenContainer';
import { useTheme } from '@/theme/useTheme';

export default function HomeScreen() {
  const { spacing, colors } = useTheme();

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
        <BigButton
          label="Call my trusted person"
          icon="account-heart"
          variant="secondary"
          onPress={() => router.push('/settings')}
          accessibilityHint="Call or text the person you trust"
        />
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
