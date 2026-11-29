import React from 'react';
import { Linking } from 'react-native';
import { useApp } from '../store';
import { Card, H, P, Btn } from './UI';
import type { ScreenResult } from '../forum';

// Shown instead of publishing a post/reply/question that trips the safety screen (rules, not AI).
export function SafetyCard({ kind, onEdit }: { kind: Exclude<ScreenResult, null>; onEdit: () => void }) {
  const { c } = useApp();
  if (kind === 'medicine') {
    return (
      <Card style={{ backgroundColor: c.yellowSoft, borderColor: c.yellow }}>
        <H>💊 Please leave out doses and medicine advice</H>
        <P>Medicine advice from other moms can be unsafe, especially with breastfeeding or blood pressure. Ask your pharmacist or care team, or use the Ask tab.</P>
        <Btn kind="ghost" label="Edit my message" onPress={onEdit} />
      </Card>
    );
  }
  const crisis = kind === 'crisis';
  return (
    <Card style={{ backgroundColor: crisis ? c.yellowSoft : c.redSoft, borderColor: crisis ? c.yellow : c.red, borderWidth: 2 }}>
      <H>{crisis ? "💛 You're not alone. Please reach out now." : '🚨 This sounds urgent'}</H>
      <P>
        {crisis
          ? 'If you are thinking about harming yourself or your baby, please talk to someone right now. Calling is free and private. We did not post this message.'
          : 'Symptoms like this need a real clinician, not a forum. Please call 911 or go to the nearest emergency room. We did not post this message.'}
      </P>
      {crisis && <Btn label="Call or text 9-8-8" onPress={() => Linking.openURL('tel:988')} />}
      <Btn kind="danger" label="Call 911" onPress={() => Linking.openURL('tel:911')} />
      <Btn kind="ghost" label="Edit my message" onPress={onEdit} />
    </Card>
  );
}
