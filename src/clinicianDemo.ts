// Fictional patients for the care-team demo. No real people or data.
export type DemoPatient = {
  id: string; name: string; day: number; delivery: string; level: 'green' | 'yellow' | 'red';
  summary: string; lastCheckIn: string; moods: number[]; bp: string[]; meds: string; bleeding: string; streak: number; history: string[];
};

export const DEMO_PATIENTS: DemoPatient[] = [
  { id: 'd1', name: 'Amara O.', day: 5, delivery: 'C-section', level: 'red',
    summary: 'Severe headache and blurred vision, history of high blood pressure',
    lastCheckIn: 'Today 7:48 AM', moods: [3, 3, 2, 2, 1], bp: ['128/82', '136/88', '148/96', '158/102'], meds: 'Labetalol: logged 2 of 3 days', bleeding: 'Light, normal', streak: 5,
    history: ['Day 3: headache (mild)', 'Day 4: headache, BP 148/96', 'Day 5: severe headache, vision changes, BP 158/102'] },
  { id: 'd2', name: 'Priya S.', day: 19, delivery: 'Vaginal birth', level: 'yellow',
    summary: 'Low mood for 5 days, trouble sleeping even when baby sleeps',
    lastCheckIn: 'Yesterday 9:10 PM', moods: [2, 2, 1, 1, 0, 1, 0], bp: ['118/76'], meds: 'No medicines tracked', bleeding: 'Spotting', streak: 2,
    history: ['Day 14: mood Okay', 'Day 16: mood Tired', 'Day 18: mood Sad, not sleeping', 'Day 19: mood Sad, wants to talk to someone'] },
  { id: 'd3', name: 'Jess T.', day: 11, delivery: 'Vaginal birth', level: 'yellow',
    summary: 'Hard, red, painful breast with chills, may be mastitis',
    lastCheckIn: 'Today 6:30 AM', moods: [3, 3, 2, 2], bp: ['116/74'], meds: 'Ibuprofen: logged daily', bleeding: 'Light', streak: 4,
    history: ['Day 9: sore nipples', 'Day 10: breast tenderness', 'Day 11: red area, chills'] },
  { id: 'd4', name: 'Maya R.', day: 34, delivery: 'C-section', level: 'green',
    summary: 'Recovering well, checking in most days',
    lastCheckIn: 'Today 8:15 AM', moods: [2, 3, 3, 3, 4, 3, 4], bp: ['112/70'], meds: 'Iron: logged 6 of 7 days', bleeding: 'Finished', streak: 9,
    history: ['Day 30: incision healing', 'Day 33: first walk outdoors', 'Day 34: no concerns'] },
  { id: 'd5', name: 'Noor K.', day: 8, delivery: 'Vaginal birth', level: 'green',
    summary: 'Typical recovery, tired but coping',
    lastCheckIn: 'Today 7:05 AM', moods: [3, 2, 3, 3, 3], bp: ['120/78'], meds: 'Prenatal vitamin: daily', bleeding: 'Moderate, lightening', streak: 8,
    history: ['Day 6: cramping while feeding', 'Day 7: stitches sore', 'Day 8: improving'] },
  { id: 'd6', name: 'Lena B.', day: 52, delivery: 'Vaginal birth', level: 'green',
    summary: 'No check-in for 4 days',
    lastCheckIn: '4 days ago', moods: [3, 3, 2], bp: [], meds: 'No medicines tracked', bleeding: 'Finished', streak: 0,
    history: ['Day 45: mood Okay', 'Day 48: last check-in', 'No check-ins since'] },
];

export const DEMO_QUEUE = [
  { id: 'qd1', profileId: 'demo-d1', patientName: 'Amara O.', deliveryLabel: 'C-section', day: 5, level: 'red',
    reasons: ['Severe headache that will not go away', 'Blurred vision or seeing spots', 'BP 158/102'],
    changes: [{ arrow: '↑', text: 'Blood pressure up from 148/96 yesterday', tone: 'worse' }, { arrow: '↑', text: 'New symptom: vision changes', tone: 'worse' }],
    time: '7:48 AM', status: 'new' },
  { id: 'qd2', profileId: 'demo-d2', patientName: 'Priya S.', deliveryLabel: 'Vaginal birth', day: 19, level: 'yellow',
    reasons: ['Low mood for 5 days', 'Not sleeping when baby sleeps'],
    changes: [{ arrow: '↓', text: 'Mood lower than last week', tone: 'worse' }],
    time: 'Yesterday 9:10 PM', status: 'new' },
  { id: 'qd3', profileId: 'demo-d3', patientName: 'Jess T.', deliveryLabel: 'Vaginal birth', day: 11, level: 'yellow',
    reasons: ['Red, painful breast with chills'],
    changes: [{ arrow: '↑', text: 'New symptom: chills', tone: 'worse' }],
    time: '6:30 AM', status: 'new' },
];
