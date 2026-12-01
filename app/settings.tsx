import { router, useFocusEffect } from 'expo-router';
import * as Speech from 'expo-speech';
import { useCallback, useState } from 'react';
import { View } from 'react-native';

import { AppText } from '@/components/AppText';
import { BigButton } from '@/components/BigButton';
import { OptionGroup, ToggleRow } from '@/components/Choice';
import { ScreenContainer } from '@/components/ScreenContainer';
import { useSettings } from '@/context/SettingsContext';
import { useTrustedPerson } from '@/context/TrustedPersonContext';
import { riskStyles } from '@/theme/risk';
import { textScaleOptions } from '@/theme/typography';
import { useTheme } from '@/theme/useTheme';
import { getFeedbackCounts, resetFeedback, type FeedbackCounts } from '@/storage/feedback';
import { clearHistory, getHistory, type HistoryEntry } from '@/storage/history';
import { beforeAfterLessons, getPracticeStats, type PracticeStats } from '@/storage/practiceStats';

const speechRates = [
  { value: 0.7, label: 'Slow' },
  { value: 0.85, label: 'A little slow' },
  { value: 1, label: 'Normal' },
] as const;

const pct = (n: number | null) => (n === null ? 'no rounds yet' : `${Math.round(n * 100)}% right`);

export default function SettingsScreen() {
  const { spacing, colors } = useTheme();
  const { settings, updateSettings } = useSettings();
  const { person } = useTrustedPerson();
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [feedback, setFeedback] = useState<FeedbackCounts>({ helpful: 0, notHelpful: 0 });
  const [practice, setPractice] = useState<PracticeStats | null>(null);

  const reload = useCallback(() => {
    void getHistory().then(setHistory);
    void getFeedbackCounts().then(setFeedback);
    void getPracticeStats().then(setPractice);
  }, []);
  useFocusEffect(reload);

  const onHistoryToggle = async (on: boolean) => {
    updateSettings({ keepHistory: on });
    // Turning history off also deletes what was saved.
    if (!on) {
      await clearHistory();
      setHistory([]);
    }
  };

  const ba = beforeAfterLessons(practice?.rounds ?? []);

  return (
    <ScreenContainer title="Settings">
      <OptionGroup
        label="Text size"
        options={textScaleOptions}
        value={settings.textScale}
        onChange={(textScale) => updateSettings({ textScale })}
      />
      <AppText color={colors.textMuted}>
        Your phone&apos;s own text size setting still works on top of this.
      </AppText>

      <ToggleRow
        label="High contrast"
        hint="White text on a black background"
        value={settings.highContrast}
        onChange={(highContrast) => updateSettings({ highContrast })}
      />

      <OptionGroup
        label="Reading-aloud speed"
        options={speechRates}
        value={settings.speechRate as (typeof speechRates)[number]['value']}
        onChange={(speechRate) => updateSettings({ speechRate })}
      />
      <BigButton
        label="Test the voice"
        icon="volume-high"
        variant="secondary"
        compact
        onPress={() =>
          Speech.speak('This is how fast I will read to you.', { rate: settings.speechRate })
        }
      />

      <AppText variant="heading">My trusted person</AppText>
      <AppText>{person ? `${person.name} — ${person.phone}` : 'Nobody saved yet.'}</AppText>
      <BigButton
        label={person ? 'Change my trusted person' : 'Add my trusted person'}
        icon="account-edit"
        variant="secondary"
        compact
        onPress={() => router.push('/trusted-person')}
      />

      <AppText variant="heading">Privacy</AppText>
      <ToggleRow
        label="Keep history of checks on this phone"
        hint="Off means nothing you check is saved."
        value={settings.keepHistory}
        onChange={onHistoryToggle}
      />
      {settings.keepHistory ? (
        <View style={{ gap: spacing.sm }}>
          {history.length === 0 ? (
            <AppText>No saved checks yet.</AppText>
          ) : (
            history.slice(0, 10).map((h) => (
              <AppText key={h.checkedAt}>
                {riskStyles[h.level].word}: “{h.text.slice(0, 60)}
                {h.text.length > 60 ? '…' : ''}”
              </AppText>
            ))
          )}
          {history.length > 0 ? (
            <BigButton
              label="Delete saved checks"
              icon="delete"
              variant="secondary"
              compact
              onPress={async () => {
                await clearHistory();
                setHistory([]);
              }}
            />
          ) : null}
        </View>
      ) : null}

      <AppText variant="heading">For the ScamShield team</AppText>
      <AppText color={colors.textMuted}>
        Anonymous counts from this phone, used when testing the app with users.
      </AppText>
      <AppText>
        “Was this helpful?” 👍 {feedback.helpful} · 👎 {feedback.notHelpful}
      </AppText>
      <AppText>Practice rounds played: {practice?.roundsPlayed ?? 0}</AppText>
      <AppText>Practice score before any lessons: {pct(ba.before)}</AppText>
      <AppText>Practice score after lessons: {pct(ba.after)}</AppText>
      <BigButton
        label="Reset feedback counts"
        variant="secondary"
        compact
        onPress={async () => {
          await resetFeedback();
          reload();
        }}
      />
    </ScreenContainer>
  );
}
