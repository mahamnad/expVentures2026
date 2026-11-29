import React from 'react';
import { Modal, View, ScrollView, Linking } from 'react-native';
import { Text } from './Emo';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useApp } from '../store';
import { Btn } from './UI';

// Full-screen emergency card: 911 button + warm-handoff script to read to the dispatcher.
export function Emergency({ visible, onClose, handoff, crisis }: any) {
  const { c, fs } = useApp();
  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <SafeAreaView style={{ flex: 1, backgroundColor: c.red }}>
        <ScrollView contentContainerStyle={{ padding: 20, paddingTop: 30 }}>
          <Text style={{ color: '#fff', fontSize: 28 * fs, fontWeight: '800', marginBottom: 8 }}>■ Get emergency help now</Text>
          <Text style={{ color: '#fff', fontSize: 17 * fs, marginBottom: 12 }}>Call 911 or go to the nearest emergency department. Do not drive yourself.</Text>
          <Btn kind="ghost" label="📞 Call 911" onPress={() => Linking.openURL('tel:911')} />
          {crisis && <Btn kind="ghost" label="💬 Call or text 9-8-8 (crisis support)" onPress={() => Linking.openURL('tel:988')} />}
          <View style={{ backgroundColor: '#fff', borderRadius: 14, padding: 14, marginTop: 14 }}>
            <Text style={{ fontWeight: '800', marginBottom: 6, color: '#B00020', fontSize: 15 * fs }}>Read this to the dispatcher:</Text>
            <Text style={{ fontSize: 17 * fs, lineHeight: 25 * fs, color: '#222' }}>{handoff}</Text>
          </View>
          <Btn kind="ghost" label="Close" onPress={onClose} />
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
}
