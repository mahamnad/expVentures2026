import React, { useState } from 'react';
import { View } from 'react-native';
import * as Speech from 'expo-speech';
import { PLAIN, SAMPLE_MEDICAL, WARNING_SIGNS } from '../data';
import { Card, H, P, Small, Btn, Chip, Input, Screen } from '../components/UI';
import { useApp } from '../store';

// Demo uses a word list. In production this calls an LLM with a clinician-approved prompt
// and keeps the original text next to the simple version (teach-back).
function simplify(text: string) {
  let out = text;
  PLAIN.forEach(([term, plain]) => { out = out.replace(new RegExp('\\b' + term + '\\b', 'gi'), plain); });
  return out;
}

export default function Explain() {
  const { c } = useApp();
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [lang, setLang] = useState('en');
  const [speaking, setSpeaking] = useState(false);

  const speak = (text: string, language: string) => {
    if (speaking) { Speech.stop(); setSpeaking(false); return; }
    setSpeaking(true);
    Speech.speak(text, { language, rate: 0.9, onDone: () => setSpeaking(false), onStopped: () => setSpeaking(false), onError: () => setSpeaking(false) });
  };
  const w = WARNING_SIGNS[lang];

  return (
    <Screen backTo="/more" title="Explain it to me" sub="Paste confusing discharge instructions and get plain language.">
      <Card>
        <Input value={input} onChangeText={setInput} placeholder="Paste medical text here..." multiline style={{ minHeight: 110, textAlignVertical: 'top' }} />
        <View style={{ flexDirection: 'row' }}>
          <Btn kind="ghost" label="Use sample" style={{ flex: 1, marginRight: 8 }} onPress={() => setInput(SAMPLE_MEDICAL)} />
          <Btn label="Explain" style={{ flex: 1 }} onPress={() => setOutput(simplify(input))} disabled={!input.trim()} />
        </View>
      </Card>
      {output !== '' && (
        <Card style={{ backgroundColor: c.primarySoft }}>
          <H>In plain language</H>
          <P>{output}</P>
          <Btn label={speaking ? '⏹ Stop' : '🔊 Read aloud'} onPress={() => speak(output, 'en-CA')} />
        </Card>
      )}
      <Card>
        <H>■ Emergency warning signs</H>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginBottom: 6 }}>
          {Object.entries(WARNING_SIGNS).map(([k, v]) => (
            <Chip key={k} label={v.name} selected={lang === k} onPress={() => { Speech.stop(); setSpeaking(false); setLang(k); }} />
          ))}
        </View>
        <P>{w.text}</P>
        <Btn kind="ghost" label={speaking ? '⏹ Stop' : '🔊 Read aloud'} onPress={() => speak(w.text, w.speech)} />
        <Small style={{ marginTop: 8 }}>Demo translations. A real version would use clinician-reviewed translations.</Small>
      </Card>
    </Screen>
  );
}
