import React from 'react';
import { Image, StyleSheet, Text as RNText, TextProps } from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useApp } from '../store';

// The app's copy still contains emoji characters. Instead of the system emoji, this replaces each one with
// a hand-picked sticker (assets/stickers), a mood face (assets/faces) or a soft line icon.
const S = {
  'frog-happy': require('../../assets/stickers/frog-happy.png'),
  'frog-smug': require('../../assets/stickers/frog-smug.png'),
  'frog-sweat': require('../../assets/stickers/frog-sweat.png'),
  'frog-kiss': require('../../assets/stickers/frog-kiss.png'),
  'frog-tears': require('../../assets/stickers/frog-tears.png'),
  'frog-sleepy': require('../../assets/stickers/frog-sleepy.png'),
  'frog-cheer': require('../../assets/stickers/frog-cheer.png'),
  'frog-shock': require('../../assets/stickers/frog-shock.png'),
  'frog-chat': require('../../assets/stickers/frog-chat.png'),
  'frog-hug': require('../../assets/stickers/frog-hug.png'),
  'frog-clover': require('../../assets/stickers/frog-clover.png'),
  'frog-heart': require('../../assets/stickers/frog-heart.png'),
  'frog-baseball': require('../../assets/stickers/frog-baseball.png'),
  'frog-stand': require('../../assets/stickers/frog-stand.png'),
  clock: require('../../assets/stickers/clock.png'),
  cloud: require('../../assets/stickers/cloud.png'),
  mochi: require('../../assets/stickers/mochi.png'),
  onigiri: require('../../assets/stickers/onigiri.png'),
  tomato: require('../../assets/stickers/tomato.png'),
  bear: require('../../assets/stickers/bear.png'),
  star: require('../../assets/stickers/star.png'),
  heart: require('../../assets/stickers/heart.png'),
  drop: require('../../assets/stickers/drop.png'),
  clover: require('../../assets/stickers/clover.png'),
  // mood faces (scale 1 to 5)
  'face-sad': require('../../assets/faces/sad.png'),
  'face-tired': require('../../assets/faces/tired.png'),
  'face-okay': require('../../assets/faces/okay.png'),
  'face-happy': require('../../assets/faces/happy.png'),
  'face-proud': require('../../assets/faces/proud.png'),
} as const;

type Spec = { s?: keyof typeof S; i?: string; m?: string; k?: number };
const MAP: Record<string, Spec> = {};
const add = (chars: string[], spec: Spec) => chars.forEach((ch) => { MAP[ch] = spec; });

// mood faces (the 5 mood options)
add(['😞'], { s: 'face-sad', k: 1.35 }); add(['😕'], { s: 'face-tired', k: 1.35 }); add(['😐'], { s: 'face-okay', k: 1.35 });
add(['🙂'], { s: 'face-happy', k: 1.35 }); add(['😊'], { s: 'face-proud', k: 1.35 });
// stickers
add(['❤', '💚', '💛', '🤍', '💜', '💞'], { s: 'heart' });
add(['⭐', '✨', '🌟'], { s: 'star' });
add(['💧'], { s: 'drop' });
add(['🌱', '🌿', '🍃', '🪴', '🍀', '🌈'], { s: 'clover' });
add(['🌷', '🌸', '🌼', '🌻', '🦋'], { s: 'frog-clover' });
add(['🤗', '🫂', '🤝', '👋'], { s: 'frog-hug' });
add(['😴', '🌙'], { s: 'frog-sleepy' });
add(['🦘', '🐾'], { s: 'frog-stand' });
add(['💬', '🤖'], { s: 'frog-chat' });
add(['👶', '🍼', '🤱', '🤰'], { s: 'bear' });
add(['💪'], { s: 'frog-cheer' });
add(['🤫'], { s: 'mochi' });
add(['🎁'], { s: 'frog-heart' });
add(['🏆', '🏅'], { s: 'frog-kiss' });
add(['🎯', '🏁'], { s: 'frog-smug' });
add(['🧣'], { s: 'frog-baseball' });
add(['🥗'], { s: 'onigiri' });
add(['🤒', '🤧'], { s: 'frog-sweat' });
add(['🚨', '🚩'], { s: 'frog-shock' });
add(['🧊'], { s: 'cloud' });
add(['🌧', '🥀'], { s: 'frog-tears' });
add(['🔥'], { s: 'tomato' });
// line icons for functional things
add(['💊'], { m: 'pill' }); add(['💉'], { m: 'needle' }); add(['🩹'], { i: 'bandage' }); add(['🩸'], { i: 'water' }); add(['🔒', '🔐'], { i: 'lock-closed' }); add(['🔓'], { i: 'lock-open' });
add(['📝'], { i: 'create' }); add(['📈'], { i: 'trending-up' }); add(['📊'], { i: 'stats-chart' }); add(['📞'], { i: 'call' });
add(['📚'], { i: 'library' }); add(['📌'], { i: 'pin' }); add(['🔎'], { i: 'search' }); add(['♿'], { i: 'accessibility' });
add(['🎬'], { i: 'videocam' }); add(['🛣', '🗺'], { i: 'map' }); add(['🩺', '👩‍⚕'], { i: 'pulse' }); add(['📅'], { i: 'calendar' });
add(['💡'], { i: 'bulb' }); add(['🔗'], { i: 'link' }); add(['✅'], { i: 'checkmark-circle' }); add(['📋'], { i: 'clipboard' });
add(['🦵'], { i: 'walk' }); add(['🔊'], { i: 'volume-high' }); add(['🕐'], { s: 'clock' }); // used once, on the medication reminder line
add(['🔁'], { i: 'repeat' }); add(['📤'], { i: 'share-outline' }); add(['⚙'], { i: 'settings' }); add(['🧩'], { i: 'extension-puzzle' });
add(['🪞'], { i: 'person' });

const esc = (x: string) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const KEYS = Object.keys(MAP).sort((a, b) => b.length - a.length);
const MATCH = new RegExp(`(${KEYS.map(esc).join('|')})\\uFE0F?`, 'gu');
// any other pictographic emoji is dropped so no system emoji ever shows (✔ ✓ ▲ ■ marks are kept)
const STRIP = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{2713}\u{2715}-\u{27BF}\u{2B50}\u{2B06}\u{2B07}️‍]/gu;

export function Glyph({ ch, size, color }: { ch: string; size: number; color?: string }) {
  const { c } = useApp();
  const spec = MAP[ch.replace(/️/g, '')];
  if (!spec) return null;
  if (spec.s) { const d = size * (spec.k || 1.5); return <Image source={S[spec.s]} style={{ width: d, height: d, resizeMode: 'contain' }} />; }
  if (spec.m) return <MaterialCommunityIcons name={spec.m as any} size={size * 1.1} color={color || c.primary} />;
  return <Ionicons name={spec.i as any} size={size * 1.05} color={color || c.primary} />;
}

function rich(node: React.ReactNode, size: number, color?: string, key = 'e'): React.ReactNode {
  if (typeof node === 'number') return node;
  if (typeof node === 'string') {
    const out: React.ReactNode[] = [];
    let last = 0;
    node.replace(MATCH, (m: string, g: string, off: number) => {
      if (off > last) out.push(node.slice(last, off).replace(STRIP, ''));
      const spec = MAP[g.replace(/️/g, '')];
      if (spec.s) { const d = size * (spec.k || 1.5); out.push(<Image key={`${key}${off}`} source={S[spec.s]} style={{ width: d, height: d, resizeMode: 'contain' }} />); }
      else if (spec.m) out.push(<MaterialCommunityIcons key={`${key}${off}`} name={spec.m as any} size={size * 1.1} color={color || undefined} />);
      else out.push(<Ionicons key={`${key}${off}`} name={spec.i as any} size={size * 1.05} color={color || undefined} />);
      last = off + m.length;
      return m;
    });
    if (last < node.length) out.push(node.slice(last).replace(STRIP, ''));
    return out.length === 1 && typeof out[0] === 'string' ? out[0] : out;
  }
  if (Array.isArray(node)) return node.map((n, i) => rich(n, size, color, `${key}${i}`));
  return node;
}

// Drop-in replacement for react-native's Text
export function Text({ children, style, ...rest }: TextProps) {
  const { c } = useApp();
  const flat: any = StyleSheet.flatten(style) || {};
  const size = flat.fontSize || 15;
  return (
    <RNText style={style} {...rest}>
      {rich(children, size, flat.color || c.primary)}
    </RNText>
  );
}
