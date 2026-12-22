/** Palette et espacements communs à tous les écrans (identité « Kaay »). */
export const COLORS = {
  primary: '#0B4F6C',
  primaryDark: '#083A50',
  primaryLight: '#E3EEF3',
  onPrimary: '#FFFFFF',
  accent: '#FFB400',
  onAccent: '#10222B',
  background: '#F2F5F6',
  card: '#FFFFFF',
  text: '#10222B',
  textMuted: '#5B6B73',
  border: '#DCE3E6',
  success: '#17684A',
  successBg: '#E3F4EC',
  warning: '#B45309',
  warningBg: '#FDF3E3',
  danger: '#B3261E',
  dangerBg: '#FDECEA',
  infoBg: '#E3EEF3',
} as const;

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
} as const;

export const RADIUS = {
  sm: 10,
  md: 14,
  lg: 18,
  full: 999,
} as const;
