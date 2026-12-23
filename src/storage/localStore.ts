/**
 * التخزين المحلي (Offline-first) عبر AsyncStorage:
 * يحفظ المشاوير المفضلة وطابور البلاغات اللي لسه ماتبعتتش لو مفيش إنترنت.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

export interface FavoriteTrip {
  id: string;
  label: string;
  fromId: string;
  fromName: string;
  toId: string;
  toName: string;
  createdAt: number;
}

export type ReportType = 'fare_change' | 'new_route' | 'pickup_note';

export interface TransitReport {
  id: string;
  type: ReportType;
  routeName: string;
  oldFare?: number;
  newFare?: number;
  details: string;
  status: 'queued_offline' | 'pending_review' | 'approved';
  createdAt: number;
}

const KEY_FAVORITES = '@erkabeh/favorites_v1';
const KEY_REPORTS = '@erkabeh/reports_v1';

export async function loadFavorites(): Promise<FavoriteTrip[]> {
  try {
    const raw = await AsyncStorage.getItem(KEY_FAVORITES);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export async function saveFavorites(items: FavoriteTrip[]): Promise<void> {
  await AsyncStorage.setItem(KEY_FAVORITES, JSON.stringify(items));
}

export async function loadReports(): Promise<TransitReport[]> {
  try {
    const raw = await AsyncStorage.getItem(KEY_REPORTS);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export async function saveReports(items: TransitReport[]): Promise<void> {
  await AsyncStorage.setItem(KEY_REPORTS, JSON.stringify(items));
}
