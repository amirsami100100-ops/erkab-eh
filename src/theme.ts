export const COLORS = {
  // الهوية البصرية لتطبيق «اركب ايه»: أخضر زمردي داكن + كهرماني ذهبي + خلفيات نقية
  primary: '#065F46',
  primaryBright: '#0F766E',
  primaryDark: '#064E3B',
  primarySoft: '#D1FAE5',
  accent: '#F59E0B',
  accentDark: '#B45309',
  accentSoft: '#FEF3C7',
  bg: '#F1F5F9',
  card: '#FFFFFF',
  cardSubtle: '#F8FAFC',
  border: '#E2E8F0',
  text: '#0F172A',
  textSecondary: '#334155',
  muted: '#64748B',
  success: '#16A34A',
  danger: '#DC2626',
  metro1: '#2563EB',
  metro2: '#EA580C',
  metro3: '#16A34A',
};

export const SHADOWS = {
  card: {
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 3,
  },
  floating: {
    shadowColor: '#064E3B',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.16,
    shadowRadius: 18,
    elevation: 6,
  },
};

export const MODE_META: Record<
  string,
  { label: string; color: string; bg: string; icon: string }
> = {
  metro: { label: 'مترو', color: '#1D4ED8', bg: '#DBEAFE', icon: '🚇' },
  microbus: { label: 'ميكروباص', color: '#B45309', bg: '#FEF3C7', icon: '🚐' },
  bus: { label: 'أتوبيس', color: '#0369A1', bg: '#E0F2FE', icon: '🚌' },
  brt: { label: 'BRT سريع', color: '#6D28D9', bg: '#EDE9FE', icon: '🚍' },
  lrt: { label: 'قطار LRT', color: '#0F766E', bg: '#CCFBF1', icon: '🚈' },
  train: { label: 'قطار', color: '#4338CA', bg: '#E0E7FF', icon: '🚆' },
  walk: { label: 'مشي', color: '#475569', bg: '#F1F5F9', icon: '🚶' },
};
