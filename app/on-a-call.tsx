import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { BigButton } from '@/components/BigButton';
import { Icon } from '@/components/Icon';
import { ReadAloudButton } from '@/components/ReadAloudButton';
import { goHome, ScreenContainer } from '@/components/ScreenContainer';
import { TrustedPersonButton } from '@/components/TrustedPersonButton';
import checklist from '@/content/call-checklist.json';
import { useTheme } from '@/theme/useTheme';

type Stage = { kind: 'question'; index: number } | { kind: 'hangUp'; reason: string } | { kind: 'noFlags' };

const questions = checklist.questions;

function HangUpScreen({ reason, onRestart }: { reason: string; onRestart: () => void }) {
  const { colors, spacing, radius } = useTheme();
  const { hangUp } = checklist;
  const speech = `${hangUp.title} ${hangUp.subtitle} ${reason} Say: ${hangUp.sayThis} ${hangUp.then}`;

  return (
    <ScreenContainer backgroundColor={colors.danger}>
      <View accessible accessibilityRole="alert" style={[styles.center, { gap: spacing.sm }]}>
        <Icon name="phone-hangup" color={colors.onDanger} size={96} />
        <AppText variant="hero" color={colors.onDanger} center accessibilityRole="header">
          {hangUp.title}
        </AppText>
        <AppText variant="heading" color={colors.onDanger} center>
          {hangUp.subtitle}
        </AppText>
      </View>

      <AppText variant="bodyLarge" color={colors.onDanger}>
        {reason}
      </AppText>

      <View
        style={{
          backgroundColor: colors.background,
          borderRadius: radius.md,
          padding: spacing.md,
          gap: spacing.xs,
        }}>
        <AppText variant="bodyLarge" bold>
          Say this:
        </AppText>
        <AppText variant="heading">“{hangUp.sayThis}”</AppText>
        <AppText>{hangUp.then}</AppText>
      </View>

      <View style={{ gap: spacing.sm }}>
        <TrustedPersonButton mode="call" variant="secondary" />
        <ReadAloudButton text={speech} />
        <BigButton label="I hung up. Go Home." icon="home" variant="secondary" compact onPress={goHome} />
        <BigButton label="Start the questions again" icon="refresh" variant="secondary" compact onPress={onRestart} />
      </View>
    </ScreenContainer>
  );
}

export default function OnACallScreen() {
  const { spacing, colors } = useTheme();
  const [stage, setStage] = useState<Stage>({ kind: 'question', index: 0 });
  const restart = () => setStage({ kind: 'question', index: 0 });

  if (stage.kind === 'hangUp') {
    return <HangUpScreen reason={stage.reason} onRestart={restart} />;
  }

  if (stage.kind === 'noFlags') {
    const { noFlags } = checklist;
    return (
      <ScreenContainer title={noFlags.title}>
        <AppText variant="bodyLarge">{noFlags.body}</AppText>
        <View style={{ gap: spacing.sm }}>
          <TrustedPersonButton mode="call" variant="primary" />
          <ReadAloudButton text={`${noFlags.title} ${noFlags.body}`} />
          <BigButton label="Start the questions again" icon="refresh" variant="secondary" compact onPress={restart} />
        </View>
      </ScreenContainer>
    );
  }

  const q = questions[stage.index];
  const isLast = stage.index === questions.length - 1;

  const onYes = () => setStage({ kind: 'hangUp', reason: q.why });
  const onNo = () =>
    setStage(isLast ? { kind: 'noFlags' } : { kind: 'question', index: stage.index + 1 });

  return (
    <ScreenContainer title="On a call right now?">
      {stage.index === 0 ? <AppText>{checklist.intro}</AppText> : null}
      <AppText color={colors.textMuted} bold>
        Question {stage.index + 1} of {questions.length}
      </AppText>
      <AppText variant="heading" accessibilityRole="header">
        {q.question}
      </AppText>

      <View style={{ gap: spacing.md }}>
        <BigButton
          label="Yes"
          icon="check-bold"
          variant="danger"
          onPress={onYes}
          accessibilityLabel={`Yes. ${q.question}`}
          style={styles.answer}
        />
        <BigButton
          label="No"
          icon="close-thick"
          variant="primary"
          onPress={onNo}
          accessibilityLabel={`No. ${q.question}`}
          style={styles.answer}
        />
      </View>

      <View style={{ gap: spacing.sm }}>
        <ReadAloudButton text={q.question} label="Read the question" />
        {stage.index > 0 ? (
          <BigButton
            label="Previous question"
            icon="arrow-up"
            variant="secondary"
            compact
            onPress={() => setStage({ kind: 'question', index: stage.index - 1 })}
          />
        ) : null}
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  center: { alignItems: 'center' },
  answer: { minHeight: 96 },
});
