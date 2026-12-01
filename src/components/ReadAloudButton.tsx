import * as Speech from 'expo-speech';
import { useEffect, useState } from 'react';

import { useSettings } from '@/context/SettingsContext';

import { BigButton } from './BigButton';

interface ReadAloudButtonProps {
  text: string;
  label?: string;
}

// Reads the given text out loud. Press again to stop.
export function ReadAloudButton({ text, label = 'Read it to me' }: ReadAloudButtonProps) {
  const { settings } = useSettings();
  const [speaking, setSpeaking] = useState(false);

  // Stop talking if the user leaves the screen.
  useEffect(() => {
    return () => {
      void Speech.stop();
    };
  }, []);

  const onPress = () => {
    if (speaking) {
      void Speech.stop();
      setSpeaking(false);
      return;
    }
    setSpeaking(true);
    Speech.speak(text, {
      rate: settings.speechRate,
      onDone: () => setSpeaking(false),
      onStopped: () => setSpeaking(false),
      onError: () => setSpeaking(false),
    });
  };

  return (
    <BigButton
      label={speaking ? 'Stop reading' : label}
      icon={speaking ? 'stop-circle' : 'volume-high'}
      variant="secondary"
      compact
      onPress={onPress}
      accessibilityHint={speaking ? 'Stops reading out loud' : 'Reads this out loud'}
    />
  );
}
