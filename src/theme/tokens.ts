import { app } from '../../app-handoff/design/tokens.ts';

/**
 * The only place the app takes design values from. Base colours come from the website
 * handoff. The rest were read from Figma because the handoff has them as null; see
 * docs/design/README.md and BACKEND-REQUESTS.md (B14).
 */
export const colors = {
  bg: app.colors.bg,
  surface: app.colors.surface,
  'surface-2': app.colors['surface-2'],
  border: app.colors.border,
  text: app.colors.text,
  'text-muted': app.colors['text-muted'],
  primary: app.colors.primary,
  'on-primary': app.colors['on-primary'],
  accent: app.colors.accent,
  'on-accent': '#2A1C05',
  glass: '#17363B99',
  'glass-stroke': '#EAF4F224',
  'nav-surface': '#10292DE0',
  scrim: '#0A1F2294',
  'primary-soft': '#6FE3D129',
  danger: '#F87171',
  success: '#4ADE9A',
  warning: '#F5B25A',
} as const;

/** Names match the files loaded in src/theme/fonts.ts. */
export const fonts = {
  display: 'InstrumentSerif_400Regular',
  'display-italic': 'InstrumentSerif_400Regular_Italic',
  light: 'Inter_300Light',
  sans: 'Inter_400Regular',
  medium: 'Inter_500Medium',
  semibold: 'Inter_600SemiBold',
} as const;

/** [size, line height, letter spacing] in dp. */
export const type = {
  'display-lg': [44, 46, -0.5],
  'display-md': [32, 36, -0.3],
  'title-lg': [20, 26, -0.2],
  'title-sm': [16, 22, -0.1],
  body: [15, 22, 0],
  'body-sm': [13, 18, 0],
  label: [14, 18, 0],
  'label-sm': [12, 16, 0.2],
  overline: [12, 16, 1.2],
} as const;

export const radius = {
  icon: 12,
  thumb: 16,
  tile: 20,
  card: 20,
  sheet: 28,
  'sheet-lg': 32,
  pill: 999,
} as const;

/** CSS box-shadow values. */
export const shadows = {
  nav: '0px 12px 16px 0px #00000066',
  glow: '0px 6px 24px 0px #6FE3D159',
} as const;

/** Layout sizes shared by several components, in dp. */
export const layout = { margin: 20, gridGap: 12, navHeight: 72, navGap: 16 } as const;
