import { Tabs } from 'expo-router/js-tabs';
import { StyleSheet, Text } from 'react-native';

import { Icon, type IconName } from '@/components/Icon';
import { useTheme } from '@/theme/useTheme';

const tabs: { name: string; title: string; icon: IconName; hint: string }[] = [
  { name: 'index', title: 'Home', icon: 'home', hint: 'Main screen' },
  { name: 'learn', title: 'Learn', icon: 'school', hint: 'Short lessons about scams' },
  { name: 'check', title: 'Check', icon: 'message-text', hint: 'Check a message for scam signs' },
  { name: 'practice', title: 'Practice', icon: 'puzzle', hint: 'Practice spotting scams' },
  { name: 'help', title: 'Help', icon: 'lifebuoy', hint: 'Get help and report a scam' },
];

export default function TabLayout() {
  const { colors, fonts } = useTheme();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.tabActive,
        tabBarInactiveTintColor: colors.tabInactive,
        tabBarStyle: {
          backgroundColor: colors.tabBar,
          borderTopColor: colors.border,
          borderTopWidth: 2,
          minHeight: 84,
        },
        tabBarItemStyle: { minHeight: 64, paddingVertical: 6 },
      }}>
      {tabs.map((tab) => (
        <Tabs.Screen
          key={tab.name}
          name={tab.name}
          options={{
            title: tab.title,
            tabBarAccessibilityLabel: `${tab.title} tab. ${tab.hint}`,
            tabBarIcon: ({ color }) => (
              <Icon name={tab.icon} color={typeof color === 'string' ? color : colors.tabInactive} size={30} />
            ),
            // 20pt labels; on very narrow phones the longest label shrinks
            // slightly instead of being cut off.
            tabBarLabel: ({ color, focused }) => (
              <Text
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.8}
                style={[
                  styles.label,
                  { color, fontSize: fonts.body.fontSize, fontWeight: focused ? '700' : '500' },
                ]}>
                {tab.title}
              </Text>
            ),
          }}
        />
      ))}
    </Tabs>
  );
}

const styles = StyleSheet.create({
  label: { textAlign: 'center' },
});
