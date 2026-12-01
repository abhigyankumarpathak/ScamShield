import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { View } from 'react-native';

import { AppText } from '@/components/AppText';
import { BigButton } from '@/components/BigButton';
import { ScreenContainer } from '@/components/ScreenContainer';
import { lessons } from '@/content/lessons';
import { getLessonProgress, type LessonProgress } from '@/storage/progress';
import { useTheme } from '@/theme/useTheme';

export default function LearnScreen() {
  const { spacing, colors } = useTheme();
  const [progress, setProgress] = useState<LessonProgress>({});

  // Reload when coming back from a lesson so the ✓ marks update.
  useFocusEffect(
    useCallback(() => {
      let active = true;
      getLessonProgress().then((p) => {
        if (active) setProgress(p);
      });
      return () => {
        active = false;
      };
    }, []),
  );

  const doneCount = lessons.filter((l) => progress[l.id]?.completed).length;

  return (
    <ScreenContainer title="Learn about scams">
      <AppText>Short lessons, about 3 minutes each. Pick any one.</AppText>
      <AppText bold color={colors.textMuted}>
        Lessons done: {doneCount} of {lessons.length}
      </AppText>
      <View style={{ gap: spacing.sm }}>
        {lessons.map((lesson) => {
          const done = progress[lesson.id]?.completed;
          return (
            <BigButton
              key={lesson.id}
              label={done ? `✓ ${lesson.title}` : lesson.title}
              icon={done ? 'check-circle' : lesson.icon}
              variant="secondary"
              onPress={() => router.push({ pathname: '/lesson/[id]', params: { id: lesson.id } })}
              accessibilityLabel={`${lesson.title}${done ? '. Done' : ''}`}
              accessibilityHint="Opens this lesson"
            />
          );
        })}
      </View>
    </ScreenContainer>
  );
}
