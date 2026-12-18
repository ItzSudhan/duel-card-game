// The look of the moonlit table: colours and the system font stacks (no web fonts are loaded; the
// game draws with fonts every desktop already has).

export const COLORS = {
  night: '#060b16',
  felt: '#0f2c3a',
  feltLight: '#1b4656',
  feltEdge: '#081722',
  rim: '#c9a35a',
  rimDark: '#6b5124',
  ink: '#f4ead2',
  inkDim: '#a9b4c2',
  inkFaint: '#61707f',
  parchment: '#f7efdc',
  parchmentShade: '#e6d7b4',
  energy: '#37e0f0',
  energyDeep: '#0a5866',
  life: '#ff5b6e',
  lifeDeep: '#5b0f1c',
  gold: '#ffd35a',
  strike: '#ff6a4d',
  ward: '#5fb2ff',
  good: '#7dff9c',
  bad: '#ff6b6b',
  panel: 'rgba(6, 14, 26, 0.72)',
  panelEdge: 'rgba(201, 163, 90, 0.55)',
};

export const FONTS = {
  numeral: '"Georgia", "Times New Roman", serif',
  title: '"Georgia", "Times New Roman", serif',
  ui: '"Avenir Next", "Segoe UI", "Helvetica Neue", Arial, sans-serif',
  condensed: '"Avenir Next Condensed", "Arial Narrow", "Helvetica Neue", Arial, sans-serif',
};

export function font(weight, size, family = FONTS.ui) {
  return `${weight} ${size}px ${family}`;
}
