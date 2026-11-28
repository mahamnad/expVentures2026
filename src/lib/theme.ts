import type { Level } from './triage';

// Change the name here and it updates across the app.
export const APP_NAME = 'Stepping Stones';

export const COLORS = {
  bg: '#F6F2FB',
  surface: '#FFFFFF',
  ink: '#2B2347',
  muted: '#6F6788',
  line: '#E6DFF3',
  primary: '#7A5BD6',
  primarySoft: '#E9E2FA',
  peachSoft: '#FFE9DC',
  sage: '#2F8A63',
  sageSoft: '#DDF2E7',
  amber: '#A35F00',
  amberSoft: '#FFF1D6',
  red: '#C0392B',
  redSoft: '#FDE3E3',
};

export const LEVELS: Record<Level, { label: string; fg: string; bg: string }> = {
  emergency: { label: 'Emergency', fg: COLORS.red, bg: COLORS.redSoft },
  urgent: { label: 'Contact today', fg: COLORS.amber, bg: COLORS.amberSoft },
  monitor: { label: 'Keep monitoring', fg: COLORS.sage, bg: COLORS.sageSoft },
};
