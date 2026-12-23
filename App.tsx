import React, { useEffect, useState } from 'react';
import {
  I18nManager,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { HomeScreen } from './src/screens/HomeScreen';
import { MetroScreen } from './src/screens/MetroScreen';
import { RoutesScreen } from './src/screens/RoutesScreen';
import { MapScreen } from './src/screens/MapScreen';
import { MoreScreen } from './src/screens/MoreScreen';
import {
  FavoriteTrip,
  loadFavorites,
  loadReports,
  saveFavorites,
  saveReports,
  TransitReport,
} from './src/storage/localStore';
import { COLORS } from './src/theme';

// تفعيل اتجاه اللغة العربية RTL
try {
  I18nManager.allowRTL(true);
} catch {
  // noop
}

type TabKey = 'home' | 'metro' | 'routes' | 'map' | 'more';

const TABS: { key: TabKey; label: string; icon: string }[] = [
  { key: 'home', label: 'من فين؟', icon: '🧭' },
  { key: 'metro', label: 'المترو', icon: '🚇' },
  { key: 'routes', label: 'المواقف', icon: '🚐' },
  { key: 'map', label: 'الخريطة', icon: '🗺️' },
  { key: 'more', label: 'بلاغات', icon: '⭐' },
];

export default function App() {
  const [tab, setTab] = useState<TabKey>('home');
  const [favorites, setFavorites] = useState<FavoriteTrip[]>([]);
  const [reports, setReports] = useState<TransitReport[]>([]);

  useEffect(() => {
    loadFavorites().then(setFavorites);
    loadReports().then(setReports);
  }, []);

  const handleAddFavorite = (item: Omit<FavoriteTrip, 'id' | 'createdAt'>) => {
    const next: FavoriteTrip[] = [
      { ...item, id: `fav_${Date.now()}`, createdAt: Date.now() },
      ...favorites.filter(
        (f) => !(f.fromId === item.fromId && f.toId === item.toId)
      ),
    ];
    setFavorites(next);
    saveFavorites(next);
  };

  const handleDeleteFavorite = (id: string) => {
    const next = favorites.filter((f) => f.id !== id);
    setFavorites(next);
    saveFavorites(next);
  };

  const handleAddReport = (report: TransitReport) => {
    const next = [report, ...reports];
    setReports(next);
    saveReports(next);
  };

  const currentTitle =
    tab === 'metro'
      ? 'دليل مترو القاهرة'
      : tab === 'routes'
      ? 'الميكروباص والأتوبيس'
      : tab === 'map'
      ? 'الخريطة وأقرب محطة'
      : 'المفضلة والبلاغات';

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar style={tab === 'home' ? 'light' : 'dark'} />

      {tab !== 'home' && (
        <View style={styles.topHeader}>
          <Text style={styles.topHeaderTitle}>{currentTitle}</Text>
        </View>
      )}

      <View style={styles.body}>
        {tab === 'home' && (
          <HomeScreen favorites={favorites} onAddFavorite={handleAddFavorite} />
        )}
        {tab === 'metro' && <MetroScreen />}
        {tab === 'routes' && <RoutesScreen />}
        {tab === 'map' && <MapScreen />}
        {tab === 'more' && (
          <MoreScreen
            favorites={favorites}
            reports={reports}
            onDeleteFavorite={handleDeleteFavorite}
            onAddReport={handleAddReport}
          />
        )}
      </View>

      <View style={styles.tabBar}>
        {TABS.map((t) => {
          const active = tab === t.key;
          return (
            <TouchableOpacity
              key={t.key}
              style={styles.tabItem}
              onPress={() => setTab(t.key)}
            >
              <Text style={styles.tabIcon}>{t.icon}</Text>
              <Text style={[styles.tabLabel, active && styles.tabLabelActive]}>
                {t.label}
              </Text>
              {active && <View style={styles.tabIndicator} />}
            </TouchableOpacity>
          );
        })}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.primary },
  topHeader: {
    backgroundColor: COLORS.card,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  topHeaderTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.text,
    textAlign: 'right',
  },
  body: { flex: 1, backgroundColor: COLORS.bg },
  tabBar: {
    flexDirection: 'row-reverse',
    backgroundColor: COLORS.card,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingTop: 6,
    paddingBottom: 8,
  },
  tabItem: { flex: 1, alignItems: 'center', position: 'relative' },
  tabIcon: { fontSize: 18 },
  tabLabel: { fontSize: 11, color: COLORS.muted, fontWeight: '600', marginTop: 2 },
  tabLabelActive: { color: COLORS.primary, fontWeight: '800' },
  tabIndicator: {
    position: 'absolute',
    top: -6,
    width: 28,
    height: 3,
    borderRadius: 2,
    backgroundColor: COLORS.primary,
  },
});
