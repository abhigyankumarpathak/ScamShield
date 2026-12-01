import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { BigButton } from '@/components/BigButton';
import { Icon } from '@/components/Icon';
import { MessageBubble } from '@/components/MessageBubble';
import { ReadAloudButton } from '@/components/ReadAloudButton';
import { ScreenContainer } from '@/components/ScreenContainer';
import { pickRound, type PracticeMessage } from '@/content/practice';
import { getPracticeStats, saveRound, emptyStats, type PracticeStats } from '@/storage/practiceStats';
import { countCompletedLessons } from '@/storage/progress';
import { useTheme } from '@/theme/useTheme';

interface Round {
  messages: PracticeMessage[];
  index: number;
  answer: boolean | null; // what the user tapped for the current message
  score: number;
  streak: number;
  longestStreak: number;
}

const newRound = (): Round => ({
  messages: pickRound(),
  index: 0,
  answer: null,
  score: 0,
  streak: 0,
  longestStreak: 0,
});

export default function PracticeScreen() {
  const { spacing, colors, radius } = useTheme();
  const [stats, setStats] = useState<PracticeStats>(emptyStats);
  const [round, setRound] = useState<Round | null>(null);
  const [finished, setFinished] = useState(false);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      getPracticeStats().then((s) => {
        if (active) setStats(s);
      });
      return () => {
        active = false;
      };
    }, []),
  );

  const start = () => {
    setRound(newRound());
    setFinished(false);
  };

  // ---------- start screen ----------
  if (!round) {
    return (
      <ScreenContainer title="Spot the scam">
        <AppText variant="bodyLarge">
          We will show you 10 messages. For each one, decide: is it a scam or is it real?
        </AppText>
        <AppText>There is no timer. Take as long as you like.</AppText>
        {stats.roundsPlayed > 0 ? (
          <AppText bold>
            Your best score: {stats.bestScore} of 10. Best streak: {stats.bestStreak} in a row.
          </AppText>
        ) : null}
        <BigButton label="Start practicing" icon="play" onPress={start} />
      </ScreenContainer>
    );
  }

  // ---------- end of round ----------
  if (finished) {
    const total = round.messages.length;
    return (
      <ScreenContainer title="Round finished!">
        <AppText variant="heading">
          You got {round.score} of {total} right.
        </AppText>
        <AppText variant="bodyLarge">
          Longest streak this round: {round.longestStreak} in a row.
        </AppText>
        <AppText bold>
          Your best ever: {stats.bestScore} of 10. Best streak: {stats.bestStreak}.
        </AppText>
        <AppText>Scammers are professionals. Every round of practice makes you harder to fool.</AppText>
        <BigButton label="Play again" icon="refresh" onPress={start} />
      </ScreenContainer>
    );
  }

  // ---------- one message ----------
  const msg = round.messages[round.index];
  const answered = round.answer !== null;
  const correct = round.answer === msg.isScam;
  const isLast = round.index === round.messages.length - 1;

  const answer = (saysScam: boolean) => {
    if (answered) return;
    const right = saysScam === msg.isScam;
    const streak = right ? round.streak + 1 : 0;
    setRound({
      ...round,
      answer: saysScam,
      score: round.score + (right ? 1 : 0),
      streak,
      longestStreak: Math.max(round.longestStreak, streak),
    });
  };

  const next = async () => {
    if (!isLast) {
      setRound({ ...round, index: round.index + 1, answer: null });
      return;
    }
    setFinished(true);
    const lessonsDone = await countCompletedLessons();
    const updated = await saveRound(
      {
        score: round.score,
        total: round.messages.length,
        lessonsDone,
        playedAt: new Date().toISOString(),
      },
      round.longestStreak,
    );
    setStats(updated);
  };

  return (
    <ScreenContainer title="Scam or real?">
      <AppText bold color={colors.textMuted}>
        Message {round.index + 1} of {round.messages.length} · Score: {round.score}
      </AppText>
      <MessageBubble from={msg.from} text={msg.text} />
      <ReadAloudButton text={`${msg.from}. ${msg.text}`} label="Read the message" />

      {!answered ? (
        <View style={[styles.row, { gap: spacing.sm }]}>
          <BigButton
            label="Scam"
            icon="alert-octagon"
            variant="danger"
            onPress={() => answer(true)}
            accessibilityLabel="This is a scam"
            style={styles.half}
          />
          <BigButton
            label="Real"
            icon="check-bold"
            variant="primary"
            onPress={() => answer(false)}
            accessibilityLabel="This is real"
            style={styles.half}
          />
        </View>
      ) : (
        <>
          <View
            accessibilityLiveRegion="polite"
            style={{
              backgroundColor: colors.surface,
              borderColor: colors.border,
              borderWidth: 2,
              borderRadius: radius.md,
              padding: spacing.md,
              gap: spacing.xs,
            }}>
            <View style={[styles.row, { gap: spacing.sm, alignItems: 'center' }]}>
              <Icon name={correct ? 'check-circle' : 'lightbulb-on'} color={colors.text} size={32} />
              <AppText variant="bodyLarge" bold style={styles.flex}>
                {correct ? 'Correct!' : 'Good try.'} This one is {msg.isScam ? 'a scam' : 'real'}.
              </AppText>
            </View>
            <AppText>{msg.explanation}</AppText>
          </View>
          <BigButton
            label={isLast ? 'See my score' : 'Next message'}
            icon="arrow-right"
            onPress={next}
          />
        </>
      )}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap' },
  half: { flexGrow: 1, flexBasis: 140 },
  flex: { flex: 1 },
});
