import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';

// Real daily reminders for medicines, using local notifications on the phone (nothing is sent to a server).
// On web, or if the mom says no to notifications, the reminder time is still saved and shown in the app.
export type Reminder = { h: number; m: number };

Notifications.setNotificationHandler({
  handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: false, shouldSetBadge: false }),
});

export const fmtTime = (r: Reminder) => {
  const h12 = r.h % 12 === 0 ? 12 : r.h % 12;
  return `${h12}:${String(r.m).padStart(2, '0')} ${r.h < 12 ? 'AM' : 'PM'}`;
};

// Accepts "8", "8:30", "8:30 pm", "20:15"
export function parseTime(text: string): Reminder | null {
  const m = text.trim().toLowerCase().match(/^(\d{1,2})(?::(\d{2}))?\s*(am|pm)?$/);
  if (!m) return null;
  let h = parseInt(m[1], 10);
  const min = m[2] ? parseInt(m[2], 10) : 0;
  if (min > 59) return null;
  if (m[3]) { if (h < 1 || h > 12) return null; h = (h % 12) + (m[3] === 'pm' ? 12 : 0); }
  else if (h > 23) return null;
  return { h, m: min };
}

export async function scheduleReminders(medName: string, times: Reminder[]): Promise<string[]> {
  if (Platform.OS === 'web' || times.length === 0) return [];
  try {
    const perm = await Notifications.requestPermissionsAsync();
    if (!perm.granted) return [];
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('meds', { name: 'Medication reminders', importance: Notifications.AndroidImportance.DEFAULT });
    }
    const ids: string[] = [];
    for (const t of times) {
      ids.push(await Notifications.scheduleNotificationAsync({
        content: { title: 'Medication reminder', body: `Time to take ${medName}.` },
        trigger: { type: Notifications.SchedulableTriggerInputTypes.DAILY, hour: t.h, minute: t.m, channelId: 'meds' },
      }));
    }
    return ids;
  } catch {
    return [];
  }
}

export async function cancelReminders(ids: string[] = []) {
  if (Platform.OS === 'web') return;
  try { await Promise.all(ids.map((id) => Notifications.cancelScheduledNotificationAsync(id))); } catch {}
}
