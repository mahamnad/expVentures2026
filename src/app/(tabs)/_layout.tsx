import { Redirect, Tabs } from 'expo-router';
import { Text } from 'react-native';
import { useApp } from '../../lib/store';
import { COLORS } from '../../lib/theme';

const icon = (emoji: string) =>
  function TabIcon({ focused }: { focused: boolean }) {
    return <Text style={{ fontSize: 20, opacity: focused ? 1 : 0.5 }}>{emoji}</Text>;
  };

export default function TabLayout() {
  const { onboarded } = useApp();
  if (!onboarded) return <Redirect href="/onboarding" />;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: COLORS.primary,
        tabBarInactiveTintColor: COLORS.muted,
        tabBarStyle: { backgroundColor: COLORS.surface, borderTopColor: COLORS.line },
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Trail', tabBarIcon: icon('🪨') }} />
      <Tabs.Screen name="checkin" options={{ title: 'Check-in', tabBarIcon: icon('💬') }} />
      <Tabs.Screen name="circle" options={{ title: 'Community', tabBarIcon: icon('🌙') }} />
      <Tabs.Screen name="ask" options={{ title: 'Ask', tabBarIcon: icon('💌') }} />
      <Tabs.Screen name="care" options={{ title: 'Care team', tabBarIcon: icon('🩺') }} />
    </Tabs>
  );
}
