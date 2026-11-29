import React from 'react';
import { View } from 'react-native';
import { useRouter } from 'expo-router';
import { useApp } from '../store';
import { THEMES } from '../theme';
import { LANGUAGES } from '../data';
import { REWARDS } from '../content';
import { Card, H, P, Small, Btn, Chip, Screen } from '../components/UI';

export default function More() {
  const app = useApp();
  const { c, user, points, owned, redeem, themeKey, setThemeKey, fs, setFs, language, setLanguage, gentle, setGentle, day, advanceDay, logout } = app;
  const router = useRouter();
  return (
    <Screen title="More" sub={`${user.name} · day ${day} · ${user.region || 'Ontario'}`}>
      <Card>
        <H>🔎 Tools</H>
        <Btn kind="ghost" label="📊 Look-back insights & visit summary" onPress={() => router.push('/summary' as any)} />
        <Btn kind="ghost" label="💬 Explain it to me (plain language, audio)" onPress={() => router.push('/explain' as any)} />
        <Btn kind="ghost" label="👩‍⚕️ Care team view (clinician dashboard demo)" onPress={() => router.push('/clinician' as any)} />
      </Card>

      <Card>
        <H>🌿 Gentle mode</H>
        <P style={{ marginBottom: 6 }}>Hides streaks, points, challenges and pop-ups. For days when progress meters add pressure. Your check-ins, trackers and support all stay.</P>
        <Chip label={gentle ? 'Gentle mode is on' : 'Turn on gentle mode'} selected={gentle} onPress={() => setGentle(!gentle)} />
      </Card>

      {!gentle && <Card>
        <H>⭐ Points: {points}</H>
        <Small style={{ marginBottom: 6 }}>Earn points for check-ins (+10), 7-day streaks (+20), quests (+5), challenges and badges (+15). Spend them on gifts for Roo.</Small>
        {REWARDS.map((r) => (
          <View key={r.id} style={{ marginBottom: 4 }}>
            <Btn kind={owned.includes(r.id) ? 'good' : 'ghost'} label={owned.includes(r.id) ? `✔ ${r.name}` : `${r.name} · ${r.cost} pts`} disabled={!owned.includes(r.id) && points < r.cost} onPress={() => redeem(r.id)} />
          </View>
        ))}
      </Card>}

      <Card>
        <H>♿ Accessibility</H>
        <P style={{ marginBottom: 6 }}>Colours and brightness</P>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
          {Object.entries(THEMES).map(([k, t]: any) => <Chip key={k} label={t.name} selected={themeKey === k} onPress={() => setThemeKey(k)} />)}
        </View>
        <P style={{ marginVertical: 6 }}>Text size</P>
        <View style={{ flexDirection: 'row' }}>
          {[['A', 1], ['A+', 1.15], ['A++', 1.3]].map(([t, v]: any) => <Chip key={t} label={t} selected={fs === v} onPress={() => setFs(v)} />)}
        </View>
        <P style={{ marginVertical: 6 }}>Language</P>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
          {LANGUAGES.map((l) => <Chip key={l} label={l} selected={language === l} onPress={() => setLanguage(l)} />)}
        </View>
        <Small>Prototype: language choices are shown as options. A full version would translate every screen with clinician-reviewed text. Warning signs can already be read aloud in English, French and Spanish under Explain.</Small>
      </Card>

      <Card>
        <H>🎬 Demo controls</H>
        <Small style={{ marginBottom: 4 }}>Fast-forward time to show how the app changes over recovery.</Small>
        <View style={{ flexDirection: 'row' }}>
          <Btn kind="ghost" style={{ flex: 1, marginRight: 8 }} label="+1 day" onPress={() => advanceDay(1)} />
          <Btn kind="ghost" style={{ flex: 1 }} label="+1 week" onPress={() => advanceDay(7)} />
        </View>
      </Card>

      <Card>
        <H>🛣️ Roadmap</H>
        <P>Partner and support-person forum, breastfeeding videos, nutrition plans, a real clinician inbox integrated with hospital systems.</P>
      </Card>

      <Btn kind="ghost" label="Log out" onPress={logout} />
    </Screen>
  );
}
