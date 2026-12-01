import { StyleSheet, View } from 'react-native';

import type { RiskReport } from '@/analyzer/types';
import { riskStyles } from '@/theme/risk';
import { useTheme } from '@/theme/useTheme';

import { AppText } from './AppText';
import { Icon } from './Icon';

interface RiskCardProps {
  report: RiskReport;
}

// Plain text version of a report, used for read-aloud and for texting
// the trusted person.
export function reportToSpeech(report: RiskReport): string {
  const style = riskStyles[report.level];
  const flags = report.redFlags.map((f) => f.plainEnglish).join(' ');
  return [
    style.headline,
    flags ? `Warning signs: ${flags}` : '',
    `What to do: ${report.nextStep}`,
    report.disclaimer,
  ]
    .filter(Boolean)
    .join(' ');
}

export function RiskCard({ report }: RiskCardProps) {
  const theme = useTheme();
  const style = riskStyles[report.level];

  return (
    <View
      style={[
        styles.card,
        { borderColor: style.background, borderRadius: theme.radius.md },
      ]}
      testID="risk-card">
      <View
        accessible
        accessibilityRole="header"
        accessibilityLabel={style.headline}
        style={[
          styles.banner,
          {
            backgroundColor: style.background,
            padding: theme.spacing.md,
            gap: theme.spacing.md,
          },
        ]}>
        <Icon name={style.icon} color={style.foreground} size={44} />
        <View style={styles.bannerText}>
          <AppText variant="heading" color={style.foreground}>
            {style.word}
          </AppText>
          <AppText color={style.foreground}>{style.detail}</AppText>
        </View>
      </View>

      <View style={{ padding: theme.spacing.md, gap: theme.spacing.md }}>
        {report.redFlags.length > 0 ? (
          <View style={{ gap: theme.spacing.sm }}>
            <AppText variant="bodyLarge" bold>
              Warning signs we found:
            </AppText>
            {report.redFlags.map((flag) => (
              <View key={flag.id} style={[styles.flagRow, { gap: theme.spacing.sm }]}>
                <Icon name="flag" color={theme.colors.text} size={26} />
                <AppText style={styles.flagText}>{flag.plainEnglish}</AppText>
              </View>
            ))}
          </View>
        ) : (
          <AppText>We did not find common warning signs.</AppText>
        )}

        <View
          style={[
            styles.nextStep,
            {
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.border,
              borderRadius: theme.radius.sm,
              padding: theme.spacing.md,
            },
          ]}>
          <AppText variant="bodyLarge" bold>
            What to do now:
          </AppText>
          <AppText variant="bodyLarge" testID="next-step">
            {report.nextStep}
          </AppText>
        </View>

        <AppText color={theme.colors.textMuted}>{report.disclaimer}</AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderWidth: 3, overflow: 'hidden' },
  banner: { flexDirection: 'row', alignItems: 'center' },
  bannerText: { flex: 1 },
  flagRow: { flexDirection: 'row', alignItems: 'flex-start' },
  flagText: { flex: 1 },
  nextStep: { borderWidth: 2 },
});
