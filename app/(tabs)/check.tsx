import * as Clipboard from 'expo-clipboard';
import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';

import { analyzeMessage, getAnalyzerMode, type RiskReport } from '@/analyzer';
import { AppText } from '@/components/AppText';
import { BigButton } from '@/components/BigButton';
import { HelpfulVote } from '@/components/HelpfulVote';
import { ReadAloudButton } from '@/components/ReadAloudButton';
import { reportToSpeech, RiskCard } from '@/components/RiskCard';
import { ScreenContainer } from '@/components/ScreenContainer';
import { TrustedPersonButton } from '@/components/TrustedPersonButton';
import { useSettings } from '@/context/SettingsContext';
import { addToHistory } from '@/storage/history';
import { useTheme } from '@/theme/useTheme';

const MAX_LENGTH = 4000;

// Text shared into the web app (PWA share target) arrives as URL params.
function sharedText(params: { text?: string; title?: string; url?: string }): string {
  return [params.title, params.text, params.url].filter(Boolean).join('\n').trim();
}

export default function CheckScreen() {
  const theme = useTheme();
  const { settings } = useSettings();
  const params = useLocalSearchParams<{ text?: string; title?: string; url?: string }>();

  const [message, setMessage] = useState('');
  const [report, setReport] = useState<RiskReport | null>(null);
  const [checking, setChecking] = useState(false);
  const [pasteNote, setPasteNote] = useState('');

  // When new shared text arrives, load it into the box (once per share).
  const shared = sharedText(params);
  const [lastShared, setLastShared] = useState('');
  if (shared && shared !== lastShared) {
    setLastShared(shared);
    setMessage(shared.slice(0, MAX_LENGTH));
    setReport(null);
  }

  const onPaste = async () => {
    try {
      const text = await Clipboard.getStringAsync();
      if (text.trim()) {
        setMessage(text.slice(0, MAX_LENGTH));
        setPasteNote('');
      } else {
        setPasteNote('Nothing to paste yet. First copy the message you got.');
      }
    } catch {
      setPasteNote('We could not paste. Tap the box and paste or type the message.');
    }
  };

  const onCheck = async () => {
    if (!message.trim()) return;
    setChecking(true);
    try {
      const result = await analyzeMessage(message);
      setReport(result);
      if (settings.keepHistory) {
        void addToHistory({ text: message, level: result.level, checkedAt: new Date().toISOString() });
      }
    } finally {
      setChecking(false);
    }
  };

  const onReset = () => {
    setReport(null);
    setMessage('');
    setPasteNote('');
  };

  if (report) {
    return (
      <ScreenContainer title="Here's what we found">
        <RiskCard report={report} />
        <View style={{ gap: theme.spacing.sm }}>
          <ReadAloudButton text={reportToSpeech(report)} />
          <TrustedPersonButton mode="text" message={message} compact />
          <BigButton label="Check another message" icon="refresh" compact onPress={onReset} />
        </View>
        <HelpfulVote />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer title="Check a message">
      <AppText>Copy the text or email you got. Then paste it below and tap “Check it.”</AppText>

      <BigButton
        label="Paste the message"
        icon="content-paste"
        variant="secondary"
        compact
        onPress={onPaste}
        accessibilityHint="Puts the message you copied into the box"
      />
      {pasteNote ? <AppText bold>{pasteNote}</AppText> : null}

      <TextInput
        value={message}
        onChangeText={(t) => setMessage(t.slice(0, MAX_LENGTH))}
        multiline
        placeholder="Paste the message here"
        placeholderTextColor={theme.colors.textMuted}
        accessibilityLabel="Message to check"
        accessibilityHint="Paste or type the message you want to check"
        textAlignVertical="top"
        style={[
          styles.input,
          theme.fonts.body,
          {
            color: theme.colors.text,
            backgroundColor: theme.colors.background,
            borderColor: theme.colors.border,
            borderRadius: theme.radius.md,
            padding: theme.spacing.md,
          },
        ]}
      />

      <BigButton
        label={checking ? 'Checking…' : 'Check it'}
        icon="shield-search"
        onPress={onCheck}
        disabled={!message.trim() || checking}
        accessibilityHint="Looks for warning signs in the message"
      />

      <AppText color={theme.colors.textMuted}>
        {getAnalyzerMode() === 'rules'
          ? 'Your message stays on this phone. It is not sent anywhere.'
          : 'Your message is checked by our server and is never saved.'}
      </AppText>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  input: {
    minHeight: 200,
    borderWidth: 2,
  },
});
