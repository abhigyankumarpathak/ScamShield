import { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';

import { useTrustedPerson } from '@/context/TrustedPersonContext';
import { useTheme } from '@/theme/useTheme';
import { isValidPhone } from '@/utils/contact';

import { AppText } from './AppText';
import { BigButton } from './BigButton';

interface TrustedPersonFormProps {
  onSaved?: () => void;
  saveLabel?: string;
}

// Name + phone for the trusted person. Saved on this phone only.
export function TrustedPersonForm({ onSaved, saveLabel = 'Save' }: TrustedPersonFormProps) {
  const theme = useTheme();
  const { person, savePerson } = useTrustedPerson();
  const [name, setName] = useState(person?.name ?? '');
  const [phone, setPhone] = useState(person?.phone ?? '');
  const [error, setError] = useState('');

  const inputStyle = [
    styles.input,
    theme.fonts.bodyLarge,
    {
      color: theme.colors.text,
      backgroundColor: theme.colors.background,
      borderColor: theme.colors.border,
      borderRadius: theme.radius.sm,
      paddingHorizontal: theme.spacing.md,
      minHeight: theme.tapTarget.min + 8,
    },
  ];

  const onSave = async () => {
    if (!name.trim()) {
      setError('Please type their name.');
      return;
    }
    if (!isValidPhone(phone)) {
      setError('Please check the phone number. It should have at least 7 digits.');
      return;
    }
    setError('');
    await savePerson({ name: name.trim(), phone: phone.trim() });
    onSaved?.();
  };

  return (
    <View style={{ gap: theme.spacing.md }}>
      <View style={{ gap: theme.spacing.xs }}>
        <AppText bold nativeID="tp-name-label">
          Their name
        </AppText>
        <TextInput
          value={name}
          onChangeText={setName}
          placeholder="For example: Maria"
          placeholderTextColor={theme.colors.textMuted}
          accessibilityLabel="Their name"
          accessibilityLabelledBy="tp-name-label"
          autoCapitalize="words"
          textContentType="name"
          style={inputStyle}
        />
      </View>
      <View style={{ gap: theme.spacing.xs }}>
        <AppText bold nativeID="tp-phone-label">
          Their phone number
        </AppText>
        <TextInput
          value={phone}
          onChangeText={setPhone}
          placeholder="For example: 555-010-0199"
          placeholderTextColor={theme.colors.textMuted}
          accessibilityLabel="Their phone number"
          accessibilityLabelledBy="tp-phone-label"
          keyboardType="phone-pad"
          textContentType="telephoneNumber"
          autoComplete="tel"
          style={inputStyle}
        />
      </View>
      {error ? (
        <AppText bold accessibilityLiveRegion="polite" accessibilityRole="alert">
          {error}
        </AppText>
      ) : null}
      <AppText color={theme.colors.textMuted}>This stays on your phone. We never send it anywhere.</AppText>
      <BigButton label={saveLabel} icon="content-save" onPress={onSave} />
    </View>
  );
}

const styles = StyleSheet.create({
  input: { borderWidth: 2 },
});
