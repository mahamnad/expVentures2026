// Four accessibility themes. Level colours are ALWAYS paired with a shape + word (✔ ▲ ■)
// so the app works for people who are colour-blind.
const base = {
  gold: '#E0A458',
  onPrimary: '#FFFFFF',
  roo: '#C98B55', // kangaroo caramel, used for accents
  rooSoft: '#F6E7D3',
};

export const THEMES = {
  default: {
    ...base,
    name: 'Eucalyptus green (default)',
    bg: '#F4F7F0', card: '#FFFFFF', primary: '#3F7050', primarySoft: '#E3EEDF',
    text: '#1F2A22', muted: '#5E6B61', border: '#D5E1D0',
    green: '#2E8B57', greenSoft: '#DDF1E4', yellow: '#B87400', yellowSoft: '#FFF3D6',
    red: '#D93025', redSoft: '#FDE7E5',
  },
  contrast: {
    ...base,
    name: 'High contrast',
    bg: '#FFFFFF', card: '#FFFFFF', primary: '#0000B8', primarySoft: '#E6E6FF',
    text: '#000000', muted: '#333333', border: '#000000',
    green: '#006400', greenSoft: '#E8F5E8', yellow: '#7A4B00', yellowSoft: '#FFF1CC',
    red: '#B00000', redSoft: '#FFE3E3',
  },
  colorblind: {
    ...base,
    name: 'Colour-blind friendly',
    bg: '#FAFAF7', card: '#FFFFFF', primary: '#0072B2', primarySoft: '#DCEBF7',
    text: '#1F1F1F', muted: '#595959', border: '#D0D0C8',
    green: '#0072B2', greenSoft: '#DCEBF7', yellow: '#B36B00', yellowSoft: '#FCEBCB',
    red: '#9B2A00', redSoft: '#F6DDD2',
  },
  dim: {
    ...base,
    name: 'Calm dark (low brightness)',
    bg: '#151D18', card: '#1F2923', primary: '#8CC9A0', primarySoft: '#2B3B31',
    text: '#EDF4EE', muted: '#A9B8AD', border: '#32423A',
    green: '#6FD3A2', greenSoft: '#1F3A30', yellow: '#F0B44C', yellowSoft: '#3E3220',
    red: '#FF8A80', redSoft: '#4A2523',
    onPrimary: '#10201A', rooSoft: '#3A3026',
  },
};

export type ThemeKey = keyof typeof THEMES;
export type Theme = (typeof THEMES)['default'];

export const levelStyle = (c: Theme, level: 'green' | 'yellow' | 'red') =>
  ({
    green: { bg: c.greenSoft, fg: c.green, label: 'Looks typical', mark: '✔' },
    yellow: { bg: c.yellowSoft, fg: c.yellow, label: 'Talk to a provider', mark: '▲' },
    red: { bg: c.redSoft, fg: c.red, label: 'Emergency', mark: '■' },
  })[level];
