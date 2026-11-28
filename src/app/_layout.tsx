import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { AppProvider } from '../lib/store';
import { COLORS } from '../lib/theme';

export default function RootLayout() {
  return (
    <AppProvider>
      <StatusBar style="dark" />
      <Stack>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="onboarding" options={{ headerShown: false, gestureEnabled: false }} />
        <Stack.Screen
          name="clinician"
          options={{
            title: 'Care team view (demo)',
            headerStyle: { backgroundColor: COLORS.bg },
            headerTintColor: COLORS.ink,
            headerShadowVisible: false,
          }}
        />
      </Stack>
    </AppProvider>
  );
}
