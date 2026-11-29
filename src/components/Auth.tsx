import React, { useState } from 'react';
import { View, Text, Linking } from 'react-native';
import { useApp } from '../store';
import { Card, H, P, Small, Btn, Chip, Input, Screen, Seg } from './UI';
import { MED_CATALOG, PREGNANCY_ISSUES, CONDITIONS, MENTAL, GOALS, STITCHES, FEEDING, SUPPORT, SLEEP, CHECKIN_TIMES } from '../content';
import { planFor } from '../logic';
import { Roo } from './Roo';
import { MOODS } from '../data';

export function Login() {
  const { c, fs, login, startSignup } = useApp();
  const [email, setEmail] = useState('');
  const [pw, setPw] = useState('');
  return (
    <Screen>
      <View style={{ alignItems: 'center', marginBottom: 4 }}><Roo size={150} /></View>
      <Text style={{ fontSize: 30 * fs, fontWeight: '800', color: c.text, textAlign: 'center' }}>Fourth Trimester Trail</Text>
      <P style={{ textAlign: 'center', color: c.muted, marginBottom: 18 }}>Hop through postpartum recovery with Roo. Your baby rides along, and everything is shaped around you.</P>

      <Card style={{ backgroundColor: c.primarySoft }}>
        <H>New here? 🦘</H>
        <P style={{ marginBottom: 4 }}>Answer a few questions and Roo will build your trail, quests and tips around your birth, health and goals.</P>
        <Btn label="Get started" onPress={startSignup} />
      </Card>

      <Card>
        <H>Welcome back</H>
        <Input value={email} onChangeText={setEmail} placeholder="Email" autoCapitalize="none" keyboardType="email-address" />
        <Input value={pw} onChangeText={setPw} placeholder="Password" secureTextEntry />
        <Btn kind="ghost" label="Log in" onPress={login} />
        <Small style={{ marginTop: 8 }}>Prototype: no real accounts. Everything you enter stays on this device.</Small>
      </Card>
    </Screen>
  );
}

const toggle = (arr: string[], v: string) => (arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);

const SAYS = [
  'Hi! I am so glad you are here.',
  'Every roo needs a name, and so does every joey.',
  'This sets your trail to the right day.',
  'Your birth shapes what recovery looks like.',
  'This helps me watch what matters most for you.',
  'I will remind you and track doses.',
  'Tiny details make your plan feel like yours.',
  'Tell me what you need most.',
  'Almost there. How are you really?',
  'Your data is yours.',
  'Here is the trail I built for you!',
];

export function Onboarding() {
  const { c, finishOnboarding, logout } = useApp();
  const [step, setStep] = useState(0);
  const [d, setD] = useState<any>({
    name: '', age: '', region: '', email: '', rooName: 'Roo', babyName: '', babies: 'one', firstBaby: true,
    phase: 'postpartum', day: '', birthType: 'vaginal', stitches: '',
    preterm: false, pretermWeeks: '', pregnancyIssues: [], conditions: [], mental: [], meds: [], otherMed: '',
    feeding: '', sleep: '', support: [], checkinTime: 'Evening',
    goals: [], confusion: '', feeling: 0, consent: false,
  });
  const set = (k: string, v: any) => setD((x: any) => ({ ...x, [k]: v }));
  const total = 11;

  const build = () => {
    const meds = MED_CATALOG.filter((m) => d.meds.includes(m.name)).map((m, i) => ({ ...m, id: 'm' + i }));
    if (d.otherMed.trim()) meds.push({ name: d.otherMed.trim(), kind: 'pill', cat: 'other', id: 'mo' });
    return {
      id: 'me', email: d.email, name: d.name.trim() || 'Friend', age: parseInt(d.age, 10) || null, region: d.region,
      rooName: d.rooName.trim() || 'Roo', babyName: d.babyName.trim(), babies: d.babies, firstBaby: d.firstBaby,
      phase: d.phase, day: d.phase === 'pregnant' ? 0 : parseInt(d.day, 10) || 0,
      birthType: d.birthType, stitches: d.stitches || (d.birthType === 'csection' ? 'C-section incision' : 'Not sure'),
      birthLabel: (d.birthType === 'csection' ? 'C-section' : 'Vaginal birth') + (d.preterm ? `, baby born at ${d.pretermWeeks || '?'} weeks` : ''),
      preterm: d.preterm, pretermWeeks: parseInt(d.pretermWeeks, 10) || null, complications: [],
      pregnancyIssues: d.pregnancyIssues, conditions: d.conditions, mental: d.mental, meds,
      feeding: d.feeding, sleep: d.sleep, support: d.support, checkinTime: d.checkinTime,
      goals: d.goals, confusion: d.confusion, feeling: d.feeling,
    };
  };

  const canNext = step === 0 ? d.name.trim().length > 0 : step === 8 ? d.feeling > 0 : step === 9 ? d.consent : true;

  const Multi = ({ options, k }: any) => (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
      {options.map((o: string) => (
        <Chip key={o} label={o} selected={d[k].includes(o)} onPress={() => set(k, toggle(d[k], o))} />
      ))}
    </View>
  );
  const Single = ({ options, k }: any) => (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
      {options.map((o: string) => (
        <Chip key={o} label={o} selected={d[k] === o} onPress={() => set(k, d[k] === o ? '' : o)} />
      ))}
    </View>
  );
  const baby = d.babyName.trim() || 'your baby';

  return (
    <Screen>
      <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 10 }}>
        <Roo size={78} bg={false} />
        <View style={{ flex: 1, backgroundColor: c.primarySoft, borderRadius: 16, padding: 12, marginLeft: 8 }}>
          <P style={{ fontWeight: '700' }}>{SAYS[step]}</P>
          <Small>Step {step + 1} of {total}</Small>
        </View>
      </View>
      <View style={{ height: 10, backgroundColor: c.primarySoft, borderRadius: 5, marginBottom: 16 }}>
        <View style={{ height: 10, width: `${((step + 1) / total) * 100}%`, backgroundColor: c.primary, borderRadius: 5 }} />
      </View>

      {step === 0 && (
        <Card>
          <H>About you</H>
          <Input value={d.name} onChangeText={(v: string) => set('name', v)} placeholder="First name" />
          <Input value={d.age} onChangeText={(v: string) => set('age', v)} placeholder="Age" keyboardType="number-pad" />
          <Input value={d.region} onChangeText={(v: string) => set('region', v)} placeholder="City / region (optional, helps find local help)" />
          <Input value={d.email} onChangeText={(v: string) => set('email', v)} placeholder="Email (optional)" autoCapitalize="none" keyboardType="email-address" />
        </Card>
      )}

      {step === 1 && (
        <Card>
          <H>Meet your Roo and your joey</H>
          <Small style={{ marginBottom: 6 }}>Your kangaroo carries your baby in her pouch all along the trail.</Small>
          <Input value={d.rooName} onChangeText={(v: string) => set('rooName', v)} placeholder="Name your kangaroo (default: Roo)" />
          <Input value={d.babyName} onChangeText={(v: string) => set('babyName', v)} placeholder="Baby's name or nickname (optional)" />
          <P style={{ marginBottom: 6 }}>How many babies?</P>
          <Seg value={d.babies} onChange={(v: string) => set('babies', v)} options={[{ k: 'one', t: 'One baby' }, { k: 'twins', t: 'Twins or more' }]} />
          <P style={{ marginBottom: 6 }}>Is this your first baby?</P>
          <Seg value={d.firstBaby ? 'y' : 'n'} onChange={(v: string) => set('firstBaby', v === 'y')} options={[{ k: 'y', t: 'First baby' }, { k: 'n', t: 'Not my first' }]} />
        </Card>
      )}

      {step === 2 && (
        <Card>
          <H>Where are you right now?</H>
          <Seg value={d.phase} onChange={(v: string) => set('phase', v)} options={[{ k: 'pregnant', t: 'About to give birth' }, { k: 'postpartum', t: 'Already gave birth' }]} />
          {d.phase === 'postpartum' && (
            <>
              <P style={{ marginBottom: 6 }}>How many days ago did you give birth?</P>
              <Input value={d.day} onChangeText={(v: string) => set('day', v)} placeholder="Days (0 = today)" keyboardType="number-pad" />
              <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
                {[['Today', '0'], ['3 days', '3'], ['1 week', '7'], ['3 weeks', '21'], ['6 weeks', '42']].map(([t, v]) => (
                  <Chip key={v} label={t} selected={d.day === v} onPress={() => set('day', v)} />
                ))}
              </View>
            </>
          )}
        </Card>
      )}

      {step === 3 && (
        <Card>
          <H>{d.phase === 'pregnant' ? 'Your planned birth' : 'Your birth'}</H>
          <Seg value={d.birthType} onChange={(v: string) => set('birthType', v)} options={[{ k: 'vaginal', t: 'Vaginal birth' }, { k: 'csection', t: 'C-section' }]} />
          <P style={{ marginBottom: 6 }}>Where are your stitches, if any?</P>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
            {STITCHES.map((s) => <Chip key={s} label={s} selected={d.stitches === s} onPress={() => set('stitches', s)} />)}
          </View>
          <P style={{ marginVertical: 6 }}>Was {baby} born early?</P>
          <Seg value={d.preterm ? 'y' : 'n'} onChange={(v: string) => set('preterm', v === 'y')} options={[{ k: 'n', t: 'No' }, { k: 'y', t: 'Yes, early' }]} />
          {d.preterm && <Input value={d.pretermWeeks} onChangeText={(v: string) => set('pretermWeeks', v)} placeholder="Born at how many weeks? (e.g. 33)" keyboardType="number-pad" />}
          <P style={{ marginBottom: 6 }}>Did anything come up during pregnancy or birth?</P>
          <Multi options={PREGNANCY_ISSUES} k="pregnancyIssues" />
        </Card>
      )}

      {step === 4 && (
        <Card>
          <H>Your health history</H>
          <P style={{ marginBottom: 6 }}>Any health conditions from before?</P>
          <Multi options={CONDITIONS} k="conditions" />
          <P style={{ marginVertical: 6 }}>Mental health history?</P>
          <Multi options={MENTAL} k="mental" />
          <Small>Optional. This helps us personalize your messages and watch what matters most for you. It never leaves this device in this prototype.</Small>
        </Card>
      )}

      {step === 5 && (
        <Card>
          <H>Medications & supplements</H>
          <P style={{ marginBottom: 6 }}>Tap what you take (pills or injections). You can track doses later.</P>
          <Multi options={MED_CATALOG.map((m) => m.name)} k="meds" />
          <Input value={d.otherMed} onChangeText={(v: string) => set('otherMed', v)} placeholder="Other medication (optional)" />
        </Card>
      )}

      {step === 6 && (
        <Card>
          <H>Daily life with {baby}</H>
          <P style={{ marginBottom: 6 }}>How are you feeding {baby}?</P>
          <Single options={FEEDING} k="feeding" />
          <P style={{ marginVertical: 6 }}>About how much do you sleep in a night right now?</P>
          <Single options={SLEEP} k="sleep" />
          <P style={{ marginVertical: 6 }}>Who is helping you? (pick any)</P>
          <Multi options={SUPPORT} k="support" />
        </Card>
      )}

      {step === 7 && (
        <Card>
          <H>What would you like help with?</H>
          <Multi options={GOALS} k="goals" />
          <P style={{ marginVertical: 6 }}>Anything you are confused or worried about?</P>
          <Input value={d.confusion} onChangeText={(v: string) => set('confusion', v)} placeholder="In your own words..." multiline style={{ minHeight: 80, textAlignVertical: 'top' }} />
        </Card>
      )}

      {step === 8 && (
        <Card>
          <H>How are you feeling right now?</H>
          <View style={{ flexDirection: 'row', marginBottom: 10 }}>
            {MOODS.map((m, i) => (
              <Text key={i} onPress={() => set('feeling', i + 1)} style={{ fontSize: 36, marginRight: 12, opacity: d.feeling === 0 || d.feeling === i + 1 ? 1 : 0.35 }}>{m}</Text>
            ))}
          </View>
          {d.feeling > 0 && d.feeling <= 2 && (
            <View style={{ backgroundColor: c.yellowSoft, borderRadius: 12, padding: 12, marginBottom: 10 }}>
              <P>I am sorry you are feeling this way. It is common after birth, and you do not have to carry it alone. We will check in on your mood, and you can message a clinician any time in the Chat tab.</P>
              <Btn kind="ghost" label="💬 Call or text 9-8-8 (24/7 crisis support)" onPress={() => Linking.openURL('tel:988')} />
              <Btn kind="ghost" label="📞 Call Health811 (811) for advice" onPress={() => Linking.openURL('tel:811')} />
              <Small style={{ marginTop: 6 }}>If you are thinking about harming yourself or your baby, call 911 now.</Small>
            </View>
          )}
          <P style={{ marginBottom: 6 }}>When should your daily check-in feel easiest?</P>
          <Single options={CHECKIN_TIMES} k="checkinTime" />
        </Card>
      )}

      {step === 9 && (
        <Card>
          <H>🔒 Your privacy</H>
          <P style={{ marginBottom: 6 }}>• You choose what to share with your care team.</P>
          <P style={{ marginBottom: 6 }}>• We only ask for what we need to personalize your recovery.</P>
          <P style={{ marginBottom: 6 }}>• This app guides you to care. It does not diagnose or replace your doctor or midwife.</P>
          <P style={{ marginBottom: 6 }}>• In an emergency, always call 911.</P>
          <P style={{ marginBottom: 10 }}>• Designed around Ontario's PHIPA principles: consent, limited collection and secure handling. In this prototype, nothing leaves your device.</P>
          <Chip label="I understand and agree" selected={d.consent} onPress={() => set('consent', !d.consent)} />
        </Card>
      )}

      {step === 10 && (
        <Card style={{ backgroundColor: c.primarySoft }}>
          <H>🦘 {d.name.trim() || 'Your'} trail is ready</H>
          <Small style={{ marginBottom: 8 }}>Here is what I set up because of what you told me:</Small>
          {planFor(build()).map((p, i) => (
            <View key={i} style={{ flexDirection: 'row', marginBottom: 8 }}>
              <Text style={{ fontSize: 20, marginRight: 8 }}>{p.emoji}</Text>
              <View style={{ flex: 1 }}><P>{p.text}</P></View>
            </View>
          ))}
          <Small>You can change any of this later. +15 points for finishing setup!</Small>
        </Card>
      )}

      <View style={{ flexDirection: 'row' }}>
        <Btn kind="ghost" label="Back" style={{ flex: 1, marginRight: 8 }} onPress={() => (step === 0 ? logout() : setStep(step - 1))} />
        <Btn label={step === total - 1 ? 'Start my trail 🦘' : 'Next'} style={{ flex: 2 }} disabled={!canNext} onPress={() => (step === total - 1 ? finishOnboarding(build()) : setStep(step + 1))} />
      </View>
    </Screen>
  );
}
