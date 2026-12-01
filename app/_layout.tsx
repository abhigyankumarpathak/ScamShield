import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { SettingsProvider, useSettings } from '@/context/SettingsContext';
import { TrustedPersonProvider } from '@/context/TrustedPersonContext';
import { useTheme } from '@/theme/useTheme';

function AppStack() {
  const { colors } = useTheme();
  const { settings } = useSettings();
  return (
    <>
      <StatusBar style={settings.highContrast ? 'light' : 'dark'} />
      {/* Our own Back/Home buttons are on every screen, so the native header is off. */}
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.background },
        }}
      />
    </>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <SettingsProvider>
        <TrustedPersonProvider>
          <AppStack />
        </TrustedPersonProvider>
      </SettingsProvider>
    </SafeAreaProvider>
  );
}
