import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  FlatList,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import {
  CairoZone,
  HUB_LOCATIONS,
  SURFACE_ROUTES,
  TransitMode,
  ZONE_LABELS,
} from '../data/transitRoutes';
import { COLORS, MODE_META, SHADOWS } from '../theme';

type FilterMode = 'all' | TransitMode;
type FilterZone = 'all' | CairoZone;

export function RoutesScreen() {
  const [query, setQuery] = useState('');
  const [modeFilter, setModeFilter] = useState<FilterMode>('all');
  const [zoneFilter, setZoneFilter] = useState<FilterZone>('all');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return SURFACE_ROUTES.filter((r) => {
      if (modeFilter !== 'all' && r.mode !== modeFilter) return false;
      const fromHub = HUB_LOCATIONS[r.fromId];
      const toHub = HUB_LOCATIONS[r.toId];
      if (
        zoneFilter !== 'all' &&
        fromHub?.zone !== zoneFilter &&
        toHub?.zone !== zoneFilter
      ) {
        return false;
      }
      if (!q) return true;
      return (
        r.name.toLowerCase().includes(q) ||
        r.pickupNote.toLowerCase().includes(q) ||
        (r.lineCode?.toLowerCase().includes(q) ?? false) ||
        (fromHub?.keywords?.some((k) => k.toLowerCase().includes(q)) ?? false) ||
        (toHub?.keywords?.some((k) => k.toLowerCase().includes(q)) ?? false)
      );
    });
  }, [query, modeFilter, zoneFilter]);

  const modeFilters: { key: FilterMode; label: string }[] = [
    { key: 'all', label: 'الكل' },
    { key: 'microbus', label: '🚐 ميكروباص' },
    { key: 'bus', label: '🚌 أتوبيس' },
    { key: 'brt', label: '🚍 BRT' },
    { key: 'lrt', label: '🚈 LRT' },
  ];

  const zoneFilters: { key: FilterZone; label: string }[] = [
    { key: 'all', label: 'كل المناطق' },
    { key: 'central', label: ZONE_LABELS.central },
    { key: 'east', label: ZONE_LABELS.east },
    { key: 'north', label: ZONE_LABELS.north },
    { key: 'south', label: ZONE_LABELS.south },
    { key: 'giza', label: ZONE_LABELS.giza },
    { key: 'new_cities', label: ZONE_LABELS.new_cities },
  ];

  return (
    <View style={styles.container}>
      <View style={styles.topBar}>
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="ابحث عن خط أو منطقة (المقطم، التجمع، مدينتي، أكتوبر، شبرا...)"
          placeholderTextColor={COLORS.muted}
          style={styles.input}
          textAlign="right"
        />

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.rowScroll}
        >
          {modeFilters.map((f) => {
            const active = modeFilter === f.key;
            return (
              <TouchableOpacity
                key={f.key}
                style={[styles.chip, active && styles.chipActive]}
                onPress={() => setModeFilter(f.key)}
              >
                <Text style={[styles.chipText, active && styles.chipTextActive]}>
                  {f.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.rowScroll}
        >
          {zoneFilters.map((z) => {
            const active = zoneFilter === z.key;
            return (
              <TouchableOpacity
                key={z.key}
                style={[styles.zoneChip, active && styles.zoneChipActive]}
                onPress={() => setZoneFilter(z.key)}
              >
                <Text
                  style={[
                    styles.zoneChipText,
                    active && styles.zoneChipTextActive,
                  ]}
                >
                  {z.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: 14, paddingBottom: 32, gap: 11 }}
        ListHeaderComponent={
          <Text style={styles.countText}>
            عدد الخطوط المعروضة: {filtered.length}
          </Text>
        }
        renderItem={({ item }) => {
          const meta = MODE_META[item.mode] ?? MODE_META.microbus;
          return (
            <View style={[styles.card, SHADOWS.card]}>
              <View style={styles.cardTop}>
                <View style={[styles.pill, { backgroundColor: meta.bg }]}>
                  <Text style={[styles.pillText, { color: meta.color }]}>
                    {meta.icon} {item.lineCode ?? meta.label}
                  </Text>
                </View>
                <Text style={styles.fare}>{item.fareEgp} ج.م</Text>
              </View>

              <Text style={styles.routeName}>{item.name}</Text>
              <View style={styles.pickupBox}>
                <Text style={styles.pickup}>📍 {item.pickupNote}</Text>
              </View>
              <View style={styles.footer}>
                <Text style={styles.metaText}>
                  ⏱ حوالي {item.durationMin} دقيقة
                </Text>
                <Text style={styles.metaText}>تحديث: {item.lastUpdated}</Text>
              </View>
            </View>
          );
        }}
        ListEmptyComponent={
          <Text style={styles.empty}>لا توجد خطوط مطابقة لبحثك حالياً.</Text>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  topBar: {
    backgroundColor: COLORS.card,
    paddingTop: 12,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    gap: 9,
  },
  input: {
    marginHorizontal: 14,
    backgroundColor: COLORS.bg,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 14,
    color: COLORS.text,
  },
  rowScroll: { paddingHorizontal: 14, gap: 6, flexDirection: 'row-reverse' },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.card,
  },
  chipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  chipText: { fontSize: 12, fontWeight: '700', color: COLORS.textSecondary },
  chipTextActive: { color: '#FFFFFF' },
  zoneChip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    backgroundColor: COLORS.bg,
  },
  zoneChipActive: { backgroundColor: COLORS.accentSoft },
  zoneChipText: { fontSize: 11, fontWeight: '700', color: COLORS.muted },
  zoneChipTextActive: { color: COLORS.accentDark },
  countText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.muted,
    textAlign: 'right',
    marginBottom: 4,
  },
  card: {
    backgroundColor: COLORS.card,
    borderRadius: 18,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'flex-end',
  },
  cardTop: {
    width: '100%',
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  pill: { paddingHorizontal: 9, paddingVertical: 4, borderRadius: 8 },
  pillText: { fontSize: 12, fontWeight: '800' },
  fare: { fontSize: 20, fontWeight: '900', color: COLORS.primaryDark },
  routeName: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.text,
    textAlign: 'right',
    marginBottom: 8,
  },
  pickupBox: {
    width: '100%',
    backgroundColor: COLORS.cardSubtle,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 7,
    marginBottom: 8,
  },
  pickup: { fontSize: 12, color: COLORS.textSecondary, textAlign: 'right', lineHeight: 18 },
  footer: {
    width: '100%',
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingTop: 8,
  },
  metaText: { fontSize: 11, color: COLORS.muted, fontWeight: '600' },
  empty: { textAlign: 'center', color: COLORS.muted, marginTop: 40 },
});
