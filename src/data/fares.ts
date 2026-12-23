/**
 * ملف أسعار التذاكر الموحّد — عدّل الأسعار هنا فقط لو حصل تغيير رسمي.
 * القيم الحالية وفقاً لتعريفة مترو أنفاق القاهرة الكبرى الرسمية (2026).
 */

export interface MetroFareTier {
  id: string;
  label: string;
  maxStations: number;
  regularPrice: number;
  reducedPrice: number; // كبار السن فوق 60 / ذوي الهمم
  colorHex: string;
  ticketName: string;
}

export const FARE_CONFIG_VERSION = '2026-12';

export const DEFAULT_METRO_FARE_TIERS: MetroFareTier[] = [
  {
    id: 'tier_1',
    label: 'حتى 9 محطات',
    maxStations: 9,
    regularPrice: 10,
    reducedPrice: 5,
    colorHex: '#EAB308',
    ticketName: 'التذكرة الصفراء',
  },
  {
    id: 'tier_2',
    label: 'من 10 إلى 16 محطة',
    maxStations: 16,
    regularPrice: 12,
    reducedPrice: 6,
    colorHex: '#16A34A',
    ticketName: 'التذكرة الخضراء',
  },
  {
    id: 'tier_3',
    label: 'من 17 إلى 23 محطة',
    maxStations: 23,
    regularPrice: 15,
    reducedPrice: 8,
    colorHex: '#DC2626',
    ticketName: 'التذكرة الحمراء',
  },
  {
    id: 'tier_4',
    label: 'أكثر من 23 محطة (حتى 39)',
    maxStations: 39,
    regularPrice: 20,
    reducedPrice: 10,
    colorHex: '#7C3AED',
    ticketName: 'التذكرة البنفسجية',
  },
];

export function calculateMetroFare(
  stationCount: number,
  options?: { reduced?: boolean; tiers?: MetroFareTier[] }
): { price: number; tier: MetroFareTier } {
  const tiers = options?.tiers ?? DEFAULT_METRO_FARE_TIERS;
  const count = Math.max(1, stationCount);
  const tier =
    tiers.find((t) => count <= t.maxStations) ?? tiers[tiers.length - 1];
  return {
    price: options?.reduced ? tier.reducedPrice : tier.regularPrice,
    tier,
  };
}
