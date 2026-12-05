import React from 'react';
import { View } from 'react-native';
import { Text } from '../components/Emo';
import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { AppProvider, useApp } from '../store';
import { Login, Onboarding } from '../components/Auth';
import CheckIn from './checkin';
import Summary from './summary';
import Explain from './explain';
import { ClinicianView } from '../components/ClinicianView';
import { Roo } from '../components/Roo';
import { useFonts, Nunito_600SemiBold, Nunito_700Bold, Nunito_800ExtraBold } from '@expo-google-fonts/nunito';

const icon = (name: any) => ({ color, focused }: any) => <Ionicons name={focused ? name : `${name}-outline`} size={24} color={color} />;

function Gate() {
  const { stage, c, toast, fs, clinicianMode, setClinicianMode, overlay } = useApp();
  if (clinicianMode) return <View style={{ flex: 1, backgroundColor: c.bg }}><ClinicianView onExit={() => setClinicianMode(false)} /></View>;
  if (stage === 'login') return <Login />;
  if (stage === 'onboarding') return <Onboarding />;
  return (
    <View style={{ flex: 1 }}>
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: c.primary,
        tabBarInactiveTintColor: c.muted,
        tabBarStyle: { backgroundColor: c.card, borderTopWidth: 0, height: 66, paddingTop: 6, paddingBottom: 8, borderTopLeftRadius: 28, borderTopRightRadius: 28, position: 'absolute', shadowColor: '#6B5B8E', shadowOpacity: 0.12, shadowRadius: 16, elevation: 10 },
        tabBarLabelStyle: { fontFamily: 'Nunito_700Bold', fontSize: 11 },
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Trail', tabBarIcon: () => <Roo size={26} bg={false} /> }} />
      <Tabs.Screen name="track" options={{ title: 'Track', tabBarIcon: icon('stats-chart') }} />
      <Tabs.Screen name="chat" options={{ title: 'Ask', tabBarIcon: icon('chatbubble-ellipses') }} />
      <Tabs.Screen name="community" options={{ title: 'Community', tabBarIcon: icon('people') }} />
      <Tabs.Screen name="more" options={{ title: 'More', tabBarIcon: icon('settings') }} />
      {/* Hidden from the tab bar, opened from other screens */}
      <Tabs.Screen name="checkin" options={{ href: null }} />
      <Tabs.Screen name="explain" options={{ href: null }} />
      <Tabs.Screen name="clinician" options={{ href: null }} />
      <Tabs.Screen name="summary" options={{ href: null }} />
    </Tabs>
    {overlay && (
      <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: c.bg }}>
        {overlay === 'checkin' && <CheckIn />}
        {overlay === 'summary' && <Summary />}
        {overlay === 'explain' && <Explain />}
      </View>
    )}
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
  const [loaded] = useFonts({ Nunito_600SemiBold, Nunito_700Bold, Nunito_800ExtraBold });
  if (!loaded) return null;
  return (
    <AppProvider>
      <Gate />
    </AppProvider>
  );
}
