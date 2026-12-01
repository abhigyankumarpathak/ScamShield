import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { recordFeedback } from '@/storage/feedback';
import { useTheme } from '@/theme/useTheme';

import { AppText } from './AppText';
import { BigButton } from './BigButton';

// Anonymous thumbs up / down. Only a count is saved, never the message.
export function HelpfulVote() {
  const { spacing } = useTheme();
  const [voted, setVoted] = useState(false);

  const vote = (helpful: boolean) => {
    setVoted(true);
    void recordFeedback(helpful);
  };

  if (voted) {
    return <AppText bold>Thank you for telling us!</AppText>;
  }

  return (
    <View style={{ gap: spacing.sm }}>
      <AppText variant="bodyLarge" bold>
        Was this helpful?
      </AppText>
      <View style={[styles.row, { gap: spacing.sm }]}>
        <BigButton
          label="👍 Yes"
          accessibilityLabel="Yes, this was helpful"
          variant="secondary"
          compact
          onPress={() => vote(true)}
          style={styles.half}
        />
        <BigButton
          label="👎 No"
          accessibilityLabel="No, this was not helpful"
          variant="secondary"
          compact
          onPress={() => vote(false)}
          style={styles.half}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap' },
  half: { flexGrow: 1, flexBasis: 140 },
});
