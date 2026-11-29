import React from 'react';
import { View, Text, Pressable, TextInput, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useApp } from '../store';

export function Card({ children, style }: any) {
  const { c } = useApp();
  return (
    <View
      style={[
        { backgroundColor: c.card, borderRadius: 18, padding: 16, marginBottom: 14, borderWidth: 1, borderColor: c.border },
        style,
      ]}
    >
      {children}
    </View>
  );
}

export function H({ children, style }: any) {
  const { c, fs } = useApp();
  return <Text style={[{ fontSize: 18 * fs, fontWeight: '700', color: c.text, marginBottom: 6 }, style]}>{children}</Text>;
}

export function P({ children, style }: any) {
  const { c, fs } = useApp();
  return <Text style={[{ fontSize: 15 * fs, lineHeight: 22 * fs, color: c.text }, style]}>{children}</Text>;
}

export function Small({ children, style }: any) {
  const { c, fs } = useApp();
  return <Text style={[{ fontSize: 12.5 * fs, lineHeight: 18 * fs, color: c.muted }, style]}>{children}</Text>;
}

export function Btn({ label, onPress, kind = 'primary', style, disabled }: any) {
  const { c, fs } = useApp();
  const bg = kind === 'primary' ? c.primary : kind === 'danger' ? c.red : kind === 'good' ? c.green : c.primarySoft;
  const fg = kind === 'ghost' ? c.primary : kind === 'primary' ? c.onPrimary : '#fff';
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        { paddingVertical: 13, paddingHorizontal: 16, borderRadius: 14, alignItems: 'center', marginTop: 8, backgroundColor: bg, opacity: disabled ? 0.4 : pressed ? 0.8 : 1 },
        style,
      ]}
    >
      <Text style={{ fontSize: 16 * fs, fontWeight: '700', color: fg, textAlign: 'center' }}>{label}</Text>
    </Pressable>
  );
}

export function Chip({ label, selected, onPress, color }: any) {
  const { c, fs } = useApp();
  const col = color || c.primary;
  return (
    <Pressable
      onPress={onPress}
      style={[
        { paddingVertical: 8, paddingHorizontal: 12, borderRadius: 999, borderWidth: 1, borderColor: c.border, backgroundColor: c.card, marginRight: 8, marginBottom: 8 },
        selected && { backgroundColor: col, borderColor: col },
      ]}
    >
      <Text style={{ fontSize: 14 * fs, color: selected ? (col === c.primary ? c.onPrimary : '#fff') : c.text }}>
        {selected ? '✓ ' : ''}
        {label}
      </Text>
    </Pressable>
  );
}

// Segmented control: options = [{k,t}]
export function Seg({ options, value, onChange }: any) {
  const { c, fs } = useApp();
  return (
    <View style={{ flexDirection: 'row', backgroundColor: c.primarySoft, borderRadius: 14, padding: 4, marginBottom: 14 }}>
      {options.map((o: any) => (
        <Pressable
          key={o.k}
          onPress={() => onChange(o.k)}
          style={{ flex: 1, paddingVertical: 9, borderRadius: 11, alignItems: 'center', backgroundColor: value === o.k ? c.card : 'transparent' }}
        >
          <Text style={{ fontSize: 13.5 * fs, fontWeight: '700', color: value === o.k ? c.primary : c.muted }}>{o.t}</Text>
        </Pressable>
      ))}
    </View>
  );
}

export function Input(props: any) {
  const { c, fs } = useApp();
  return (
    <TextInput
      placeholderTextColor={c.muted}
      {...props}
      style={[
        { borderWidth: 1, borderColor: c.border, borderRadius: 12, padding: 12, fontSize: 16 * fs, backgroundColor: c.card, color: c.text, marginBottom: 10 },
        props.style,
      ]}
    />
  );
}

// Page wrapper: safe area + scroll + title. `backTo` adds a back link for pages hidden from the tab bar.
export function Screen({ title, sub, children, backTo, scroll = true }: any) {
  const { c, fs } = useApp();
  const router = useRouter();
  const body = (
    <>
      {backTo && (
        <Text onPress={() => router.navigate(backTo as any)} style={{ color: c.primary, fontSize: 15 * fs, marginBottom: 8, fontWeight: '600' }}>
          ← Back
        </Text>
      )}
      {title && <Text style={{ fontSize: 26 * fs, fontWeight: '800', color: c.text }}>{title}</Text>}
      {sub && <Text style={{ fontSize: 15 * fs, color: c.muted, marginBottom: 12, marginTop: 2 }}>{sub}</Text>}
      {children}
    </>
  );
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: c.bg }}>
      {scroll ? (
        <ScrollView contentContainerStyle={{ padding: 16, paddingTop: 28, paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
          {body}
        </ScrollView>
      ) : (
        <View style={{ flex: 1, padding: 16, paddingTop: 28 }}>{body}</View>
      )}
    </SafeAreaView>
  );
}
