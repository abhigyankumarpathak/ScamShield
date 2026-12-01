import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { BigButton } from '@/components/BigButton';
import { Icon } from '@/components/Icon';
import { ReadAloudButton } from '@/components/ReadAloudButton';
import { ScreenContainer } from '@/components/ScreenContainer';
import { getLesson, lessonToSpeech, type Lesson } from '@/content/lessons';
import { saveLessonResult } from '@/storage/progress';
import { useTheme } from '@/theme/useTheme';

function BulletList({ items, icon }: { items: string[]; icon: 'flag' | 'check' }) {
  const { spacing, colors } = useTheme();
  return (
    <View style={{ gap: spacing.sm }}>
      {items.map((item) => (
        <View key={item} style={[styles.row, { gap: spacing.sm }]}>
          <Icon name={icon} color={colors.text} size={26} />
          <AppText style={styles.flex}>{item}</AppText>
        </View>
      ))}
    </View>
  );
}

function LessonBody({ lesson, onStartQuiz }: { lesson: Lesson; onStartQuiz: () => void }) {
  const { spacing, colors, radius } = useTheme();
  return (
    <ScreenContainer title={lesson.title}>
      <AppText variant="bodyLarge">{lesson.summary}</AppText>
      <ReadAloudButton text={lessonToSpeech(lesson)} label="Read this lesson to me" />

      <AppText variant="heading">What it looks like</AppText>
      <View
        accessible
        accessibilityLabel={`Example ${lesson.example.from}: ${lesson.example.text}`}
        style={{
          backgroundColor: colors.surface,
          borderColor: colors.border,
          borderWidth: 2,
          borderRadius: radius.md,
          padding: spacing.md,
          gap: spacing.xs,
        }}>
        <AppText bold color={colors.textMuted}>
          {lesson.example.from}
        </AppText>
        <AppText>{lesson.example.text}</AppText>
      </View>

      <AppText variant="heading">Warning signs</AppText>
      <BulletList items={lesson.redFlags} icon="flag" />

      <AppText variant="heading">What to do</AppText>
      <BulletList items={lesson.whatToDo} icon="check" />

      <AppText>Scammers are professionals. Anyone can be fooled — knowing the signs helps.</AppText>
      <BigButton label="Take the 3-question quiz" icon="help-circle" onPress={onStartQuiz} />
    </ScreenContainer>
  );
}

function Quiz({ lesson, onFinish }: { lesson: Lesson; onFinish: (score: number) => void }) {
  const { spacing, colors, radius } = useTheme();
  const [index, setIndex] = useState(0);
  const [chosen, setChosen] = useState<number | null>(null);
  const [score, setScore] = useState(0);

  const q = lesson.quiz[index];
  const isLast = index === lesson.quiz.length - 1;
  const correct = chosen === q.answer;

  const choose = (i: number) => {
    if (chosen !== null) return;
    setChosen(i);
    if (i === q.answer) setScore((s) => s + 1);
  };

  const next = () => {
    if (isLast) {
      onFinish(score);
    } else {
      setIndex(index + 1);
      setChosen(null);
    }
  };

  return (
    <ScreenContainer title="Quiz">
      <AppText bold color={colors.textMuted}>
        Question {index + 1} of {lesson.quiz.length}
      </AppText>
      <AppText variant="heading" accessibilityRole="header">
        {q.question}
      </AppText>
      <ReadAloudButton text={[q.question, ...q.options].join('. ')} label="Read the question" />

      <View style={{ gap: spacing.sm }}>
        {q.options.map((option, i) => (
          <BigButton
            key={option}
            label={chosen !== null && i === q.answer ? `✓ ${option}` : option}
            variant={chosen === i ? 'primary' : 'secondary'}
            onPress={() => choose(i)}
            disabled={chosen !== null && chosen !== i && i !== q.answer}
            accessibilityLabel={option}
          />
        ))}
      </View>

      {chosen !== null ? (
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
          <View style={[styles.row, { gap: spacing.sm }]}>
            <Icon name={correct ? 'check-circle' : 'lightbulb-on'} color={colors.text} size={32} />
            <AppText variant="bodyLarge" bold>
              {correct ? "That's right!" : `Good try. The answer is: ${q.options[q.answer]}`}
            </AppText>
          </View>
          <AppText>{q.explanation}</AppText>
        </View>
      ) : null}

      {chosen !== null ? (
        <BigButton
          label={isLast ? 'See my result' : 'Next question'}
          icon="arrow-right"
          onPress={next}
        />
      ) : null}
    </ScreenContainer>
  );
}

function Finished({
  lesson,
  score,
  onRetry,
}: {
  lesson: Lesson;
  score: number;
  onRetry: () => void;
}) {
  const { spacing } = useTheme();
  const total = lesson.quiz.length;
  return (
    <ScreenContainer title="You finished this lesson!">
      <AppText variant="heading">
        You got {score} of {total} right.
      </AppText>
      <AppText variant="bodyLarge">
        {score === total
          ? 'Great job. You know the warning signs for this scam.'
          : 'Nice work. Every lesson makes you harder to fool.'}
      </AppText>
      <View style={{ gap: spacing.sm }}>
        <BigButton label="Back to all lessons" icon="school" onPress={() => router.navigate('/learn')} />
        <BigButton label="Try the quiz again" icon="refresh" variant="secondary" compact onPress={onRetry} />
      </View>
    </ScreenContainer>
  );
}

export default function LessonScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const lesson = getLesson(String(id));
  const [stage, setStage] = useState<'read' | 'quiz' | 'done'>('read');
  const [score, setScore] = useState(0);

  if (!lesson) {
    return (
      <ScreenContainer title="Lesson not found">
        <AppText>{"We couldn't find that lesson. Go back and pick another one."}</AppText>
      </ScreenContainer>
    );
  }

  if (stage === 'quiz') {
    return (
      <Quiz
        lesson={lesson}
        onFinish={(s) => {
          setScore(s);
          setStage('done');
          void saveLessonResult(lesson.id, s, lesson.quiz.length);
        }}
      />
    );
  }

  if (stage === 'done') {
    return <Finished lesson={lesson} score={score} onRetry={() => setStage('quiz')} />;
  }

  return <LessonBody lesson={lesson} onStartQuiz={() => setStage('quiz')} />;
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-start' },
  flex: { flex: 1 },
});
