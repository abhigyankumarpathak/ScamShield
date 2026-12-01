import { useState } from 'react';
import { View } from 'react-native';

import { AppText } from '@/components/AppText';
import { BigButton } from '@/components/BigButton';
import { goBackOrHome, ScreenContainer } from '@/components/ScreenContainer';
import { TrustedPersonForm } from '@/components/TrustedPersonForm';
import { useTrustedPerson } from '@/context/TrustedPersonContext';
import { useTheme } from '@/theme/useTheme';

export default function TrustedPersonScreen() {
  const { spacing } = useTheme();
  const { person, clearPerson } = useTrustedPerson();
  const [confirmRemove, setConfirmRemove] = useState(false);

  return (
    <ScreenContainer title="My trusted person">
      <AppText variant="bodyLarge">
        This is someone you can call or text when a message or call feels wrong — like a son,
        daughter, grandchild, or close friend.
      </AppText>

      <TrustedPersonForm onSaved={goBackOrHome} saveLabel="Save my trusted person" />

      {person ? (
        <View style={{ gap: spacing.sm }}>
          {!confirmRemove ? (
            <BigButton
              label="Remove this person"
              icon="account-remove"
              variant="secondary"
              compact
              onPress={() => setConfirmRemove(true)}
            />
          ) : (
            <>
              <AppText bold>Remove {person.name}? You can add someone again later.</AppText>
              <BigButton
                label={`Yes, remove ${person.name}`}
                variant="danger"
                compact
                onPress={async () => {
                  await clearPerson();
                  setConfirmRemove(false);
                }}
              />
              <BigButton
                label="No, keep them"
                variant="secondary"
                compact
                onPress={() => setConfirmRemove(false)}
              />
            </>
          )}
        </View>
      ) : null}
    </ScreenContainer>
  );
}
