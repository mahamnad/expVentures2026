import React from 'react';
import { Text, View } from 'react-native';
import { Tabs } from 'expo-router';
import { AppProvider, useApp } from '../store';
import { Login, Onboarding } from '../components/Auth';
import { Roo } from '../components/Roo';

const icon = (e: string) => () => <Text style={{ fontSize: 20 }}>{e}</Text>;

function Gate() {
  const { stage, c, toast, fs } = useApp();
  if (stage === 'login') return <Login />;
  if (stage === 'onboarding') return <Onboarding />;
  return (
    <View style={{ flex: 1 }}>
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: c.primary,
        tabBarInactiveTintColor: c.muted,
        tabBarStyle: { backgroundColor: c.card, borderTopColor: c.border },
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Trail', tabBarIcon: () => <Roo size={26} bg={false} /> }} />
      <Tabs.Screen name="track" options={{ title: 'Track', tabBarIcon: icon('📈') }} />
      <Tabs.Screen name="chat" options={{ title: 'Chat', tabBarIcon: icon('💬') }} />
      <Tabs.Screen name="community" options={{ title: 'Community', tabBarIcon: icon('🫂') }} />
      <Tabs.Screen name="more" options={{ title: 'More', tabBarIcon: icon('⚙️') }} />
      {/* Hidden from the tab bar, opened from other screens */}
      <Tabs.Screen name="checkin" options={{ href: null }} />
      <Tabs.Screen name="explain" options={{ href: null }} />
      <Tabs.Screen name="clinician" options={{ href: null }} />
      <Tabs.Screen name="summary" options={{ href: null }} />
    </Tabs>
    {toast && (
      <View pointerEvents="none" style={{ position: 'absolute', top: 54, left: 16, right: 16, backgroundColor: c.primary, borderRadius: 16, padding: 14, flexDirection: 'row', alignItems: 'center', elevation: 6, shadowColor: '#000', shadowOpacity: 0.2, shadowRadius: 8 }}>
        <Text style={{ fontSize: 30, marginRight: 10 }}>{toast.emoji}</Text>
        <View style={{ flex: 1 }}>
          <Text style={{ color: c.onPrimary, fontWeight: '800', fontSize: 16 * fs }}>{toast.title}</Text>
          {!!toast.text && <Text style={{ color: c.onPrimary, fontSize: 13.5 * fs }}>{toast.text}</Text>}
        </View>
      </View>
    )}
    </View>
  );
}

export default function Layout() {
  return (
    <AppProvider>
      <Gate />
    </AppProvider>
  );
}
