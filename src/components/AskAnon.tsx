import React, { useState } from 'react';
import { View } from 'react-native';
import { useApp } from '../store';
import { ASK_CATEGORIES, screenText } from '../forum';
import { Card, H, P, Small, Btn, Chip, Input } from './UI';
import { SafetyCard } from './Safety';

// Anonymous question to a clinician. No name is attached; background is shared only if she chooses.
export function AskAnon() {
  const { c, user, questions, askQuestion, qaLibrary } = useApp();
  const [cat, setCat] = useState(ASK_CATEGORIES[0]);
  const [text, setText] = useState('');
  const [withContext, setWithContext] = useState(false);
  const [publish, setPublish] = useState(true);
  const [blocked, setBlocked] = useState<any>(null);
  const [libCat, setLibCat] = useState('All');
  const [open, setOpen] = useState<string | null>(null);

  const context = user ? `${user.birthType === 'csection' ? 'C-section' : 'Vaginal birth'}, about week ${Math.max(1, Math.ceil((user.day || 0) / 7))} postpartum` : null;

  const send = () => {
    // medicine wording is allowed here: a clinician is the right person to answer it
    const hit = screenText(text, { medicine: false });
    if (hit) { setBlocked(hit); return; }
    askQuestion({ category: cat, text: text.trim(), context: withContext ? context : null, publish });
    setText(''); setBlocked(null);
  };

  const cats = ['All', ...Array.from(new Set(qaLibrary.map((q: any) => q.category)))] as string[];
  const lib = qaLibrary.filter((q: any) => libCat === 'All' || q.category === libCat);

  return (
    <>
      <Card style={{ backgroundColor: c.primarySoft }}>
        <H>🔒 Ask a clinician, anonymously</H>
        <P>Your name is never attached. A nurse or doctor answers in this tab, and you choose whether your answer helps other moms. Not for emergencies: call 911.</P>
      </Card>

      <Card>
        <P style={{ fontWeight: '700', marginBottom: 6 }}>What is it about?</P>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
          {ASK_CATEGORIES.map((k) => <Chip key={k} label={k} selected={cat === k} onPress={() => setCat(k)} />)}
        </View>
        <Input value={text} onChangeText={(t: string) => { setText(t); setBlocked(null); }} placeholder="Ask anything, even the things that feel embarrassing..." multiline style={{ minHeight: 80, textAlignVertical: 'top' }} />
        <Chip label={`Share my background with the clinician (${context})`} selected={withContext} onPress={() => setWithContext(!withContext)} />
        <Chip label="Share the answer with other moms (your question stays anonymous)" selected={publish} onPress={() => setPublish(!publish)} />
        {blocked && <SafetyCard kind={blocked} onEdit={() => setBlocked(null)} />}
        <Btn label="Send anonymously" onPress={send} disabled={!text.trim()} />
        <Small style={{ marginTop: 6 }}>Sample answers are written by the prototype team and need review by a real clinician. A real service would answer within a set time.</Small>
      </Card>

      {questions.length > 0 && (
        <>
          <H style={{ marginTop: 4 }}>Your questions</H>
          {questions.map((q: any) => (
            <Card key={q.id}>
              <Small>{q.category} · {q.when} · {q.status === 'answered' ? '✔ Answered' : '⏳ Waiting for a clinician'}</Small>
              <P style={{ marginVertical: 4 }}>{q.text}</P>
              {q.answer ? (
                <View style={{ backgroundColor: c.greenSoft, borderRadius: 12, padding: 10 }}>
                  <P style={{ fontWeight: '700' }}>✔ {q.answer.by}</P>
                  <P>{q.answer.text}</P>
                </View>
              ) : <Small>Open the Care team view under More to play the clinician and answer this in the demo.</Small>}
            </Card>
          ))}
        </>
      )}

      <H style={{ marginTop: 8 }}>📚 Common questions</H>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
        {cats.map((k) => <Chip key={k} label={k} selected={libCat === k} onPress={() => setLibCat(k)} />)}
      </View>
      {lib.map((q: any) => (
        <Card key={q.id}>
          <P style={{ fontWeight: '700' }} >{q.q}</P>
          <Small>{q.category}</Small>
          {open === q.id ? (
            <>
              <P style={{ marginTop: 6 }}>{q.a}</P>
              <Small style={{ marginTop: 4 }}>— {q.by}</Small>
              <Btn kind="ghost" label="Hide answer" onPress={() => setOpen(null)} />
            </>
          ) : <Btn kind="ghost" label="Read answer" onPress={() => setOpen(q.id)} />}
        </Card>
      ))}
    </>
  );
}
