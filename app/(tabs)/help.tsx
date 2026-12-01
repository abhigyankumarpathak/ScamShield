import { View } from 'react-native';

import { AppText } from '@/components/AppText';
import { BigButton } from '@/components/BigButton';
import { Icon } from '@/components/Icon';
import { ScreenContainer } from '@/components/ScreenContainer';
import { TrustedPersonButton } from '@/components/TrustedPersonButton';
import data from '@/content/resources.json';
import { useTheme } from '@/theme/useTheme';
import { callUrl, openUrl } from '@/utils/contact';

interface Resource {
  id: string;
  name: string;
  description: string;
  phone: string | null;
  url: string | null;
  verified: boolean;
}

const resources = data.resources as Resource[];

export default function HelpScreen() {
  const { spacing, colors, radius } = useTheme();
  const unverified = resources.filter((r) => !r.verified).length;

  return (
    <ScreenContainer title="Get help">
      <AppText variant="bodyLarge">
        Being targeted by a scam is not your fault. Scammers are professionals. Anyone can be fooled.
      </AppText>

      <TrustedPersonButton mode="call" variant="primary" />

      <AppText variant="heading">If you already sent money or shared information</AppText>
      <View style={{ gap: spacing.sm }}>
        {data.ifYouPaid.map((step, i) => (
          <View key={step} style={{ flexDirection: 'row', gap: spacing.sm }}>
            <AppText bold>{i + 1}.</AppText>
            <AppText style={{ flex: 1 }}>{step}</AppText>
          </View>
        ))}
      </View>

      <AppText variant="heading">Report a scam</AppText>
      {__DEV__ && unverified > 0 ? (
        // Only shows in development builds, as a reminder before release.
        <AppText bold color={colors.danger}>
          Developer note: {unverified} resources are not verified yet. Check every number and link
          before release.
        </AppText>
      ) : null}
      <View style={{ gap: spacing.md }}>
        {resources.map((r) => (
          <View
            key={r.id}
            style={{
              borderColor: colors.border,
              borderWidth: 2,
              borderRadius: radius.md,
              padding: spacing.md,
              gap: spacing.sm,
            }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
              <Icon name="shield-account" color={colors.text} size={28} />
              <AppText variant="bodyLarge" bold style={{ flex: 1 }} accessibilityRole="header">
                {r.name}
              </AppText>
            </View>
            <AppText>{r.description}</AppText>
            {r.phone ? (
              <BigButton
                label={`Call ${r.phone}`}
                icon="phone"
                variant="secondary"
                compact
                onPress={() => openUrl(callUrl(r.phone!))}
                accessibilityLabel={`Call ${r.name} at ${r.phone}`}
              />
            ) : null}
            {r.url ? (
              <BigButton
                label="Open their website"
                icon="open-in-new"
                variant="secondary"
                compact
                onPress={() => openUrl(r.url!)}
                accessibilityLabel={`Open the website for ${r.name}`}
              />
            ) : null}
          </View>
        ))}
      </View>
    </ScreenContainer>
  );
}
