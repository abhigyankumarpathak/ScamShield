import { router } from 'expo-router';

import { useTrustedPerson } from '@/context/TrustedPersonContext';
import { askTrustedPersonText, callUrl, openUrl, smsUrl } from '@/utils/contact';

import { BigButton, type BigButtonVariant } from './BigButton';

interface TrustedPersonButtonProps {
  mode: 'call' | 'text';
  // For "text": the suspicious message, so they can see what we got.
  message?: string;
  variant?: BigButtonVariant;
  compact?: boolean;
  // Fixed label, e.g. "Call my trusted person" on the Home screen.
  label?: string;
}

// Calls or texts the saved trusted person. If nobody is saved yet,
// it opens the screen to add them.
export function TrustedPersonButton({
  mode,
  message,
  variant = 'secondary',
  compact,
  label: fixedLabel,
}: TrustedPersonButtonProps) {
  const { person } = useTrustedPerson();

  if (!person) {
    return (
      <BigButton
        label={fixedLabel ?? 'Add my trusted person'}
        icon="account-plus"
        variant={variant}
        compact={compact}
        onPress={() => router.push('/trusted-person')}
        accessibilityHint="Save someone you trust so you can reach them with one tap"
      />
    );
  }

  const label = fixedLabel ?? (mode === 'call' ? `Call ${person.name}` : `Ask ${person.name}`);
  const onPress = () => {
    const url =
      mode === 'call'
        ? callUrl(person.phone)
        : smsUrl(person.phone, askTrustedPersonText(person.name, message));
    void openUrl(url);
  };

  return (
    <BigButton
      label={label}
      icon={mode === 'call' ? 'phone' : 'message-reply-text'}
      variant={variant}
      compact={compact}
      onPress={onPress}
      accessibilityHint={
        mode === 'call'
          ? `Calls ${person.name}`
          : `Opens a text to ${person.name} asking if this message is real`
      }
    />
  );
}
