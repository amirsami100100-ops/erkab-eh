import React, { useState } from 'react';
import {
  ScrollView,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { METRO_LINES, METRO_STATIONS, MetroLineId } from '../data/metro';
import { calculateMetroFare, DEFAULT_METRO_FARE_TIERS } from '../data/fares';
import { COLORS, SHADOWS } from '../theme';

export function MetroScreen() {
  const [selectedLine, setSelectedLine] = useState<MetroLineId>('L1');
  const [stopsCount, setStopsCount] = useState(8);
  const [reduced, setReduced] = useState(false);

  const line = METRO_LINES[selectedLine];
  const calc = calculateMetroFare(stopsCount, { reduced });

  const renderStationList = (ids: string[]) =>
    ids.map((id, idx) => {
      const s = METRO_STATIONS[id];
      if (!s) return null;
      return (
        <View key={id} style={styles.stationRow}>
          <View style={styles.stationIndex}>
            <View
              style={[
                styles.stationDot,
                {
                  borderColor: line.color,
                  backgroundColor: s.isInterchange ? line.color : '#FFFFFF',
                },
              ]}
            />
            {idx < ids.length - 1 && (
              <View style={[styles.stationStem, { backgroundColor: line.color }]} />
            )}
          </View>
          <View style={styles.stationBody}>
            <View style={styles.stationTop}>
              <Text style={styles.stationName}>{s.name}</Text>
              {s.isInterchange && (
                <View style={styles.interchangeBadge}>
                  <Text style={styles.interchangeText}>🔄 تبادلية</Text>
                </View>
              )}
            </View>
            {s.note ? <Text style={styles.stationNote}>{s.note}</Text> : null}
          </View>
        </View>
      );
    });

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* بطاقة التذكرة المصرية الواقعية بألوان الفئات الرسمية */}
      <View style={[styles.ticketCard, SHADOWS.floating, { backgroundColor: calc.tier.colorHex }]}>
        <View style={styles.ticketTop}>
          <Text style={styles.ticketBrand}>🚇 تذكرة مترو القاهرة (2026)</Text>
          <Text style={styles.ticketSub}>
            {reduced ? 'مخفضة (كبار السن / ذوي الهمم)' : 'رحلة واحدة — عادية'}
          </Text>
        </View>

        <View style={styles.ticketDivider} />

        <View style={styles.ticketMain}>
          <View style={{ alignItems: 'flex-end' }}>
            <Text style={styles.ticketTierName}>{calc.tier.ticketName}</Text>
            <Text style={styles.ticketRange}>{calc.tier.label}</Text>
          </View>
          <View style={styles.ticketPriceWrap}>
            <Text style={styles.ticketPriceNum}>{calc.price}</Text>
            <Text style={styles.ticketPriceCur}>جنيه</Text>
          </View>
        </View>
      </View>

      {/* أدوات الحساب السريع */}
      <View style={[styles.calcCard, SHADOWS.card]}>
        <View style={styles.counterRow}>
          <TouchableOpacity
            style={styles.counterBtn}
            onPress={() => setStopsCount((n) => Math.max(1, n - 1))}
          >
            <Text style={styles.counterBtnText}>−</Text>
          </TouchableOpacity>
          <View style={styles.counterValueBox}>
            <Text style={styles.counterNumber}>{stopsCount}</Text>
            <Text style={styles.counterLabel}>عدد المحطات</Text>
          </View>
          <TouchableOpacity
            style={styles.counterBtn}
            onPress={() => setStopsCount((n) => Math.min(39, n + 1))}
          >
            <Text style={styles.counterBtnText}>+</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.toggleRow}>
          <TouchableOpacity
            style={[styles.toggleBtn, !reduced && styles.toggleActive]}
            onPress={() => setReduced(false)}
          >
            <Text style={[styles.toggleText, !reduced && styles.toggleActiveText]}>
              تذكرة عادية
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.toggleBtn, reduced && styles.toggleActive]}
            onPress={() => setReduced(true)}
          >
            <Text style={[styles.toggleText, reduced && styles.toggleActiveText]}>
              مخفضة (50%)
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.tiersGrid}>
          {DEFAULT_METRO_FARE_TIERS.map((t) => (
            <View key={t.id} style={styles.tierMini}>
              <View style={[styles.tierDot, { backgroundColor: t.colorHex }]} />
              <Text style={styles.tierMiniText}>
                {t.maxStations === 9
                  ? '≤9'
                  : t.maxStations === 16
                  ? '10-16'
                  : t.maxStations === 23
                  ? '17-23'
                  : '24+'}{' '}
                : {reduced ? t.reducedPrice : t.regularPrice}ج
              </Text>
            </View>
          ))}
        </View>
      </View>

      <Text style={styles.sectionTitle}>الخطوط الثلاثة (84 محطة)</Text>
      <View style={styles.lineTabs}>
        {(['L1', 'L2', 'L3'] as MetroLineId[]).map((id) => {
          const l = METRO_LINES[id];
          const active = selectedLine === id;
          return (
            <TouchableOpacity
              key={id}
              style={[
                styles.lineTab,
                active && { backgroundColor: l.color, borderColor: l.color },
              ]}
              onPress={() => setSelectedLine(id)}
            >
              <Text style={[styles.lineTabText, active && { color: '#FFFFFF' }]}>
                {l.shortName}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <View style={[styles.lineCard, SHADOWS.card]}>
        <Text style={[styles.lineTitle, { color: line.color }]}>{line.name}</Text>
        {renderStationList(line.stationIds)}

        {line.branches?.map((br) => (
          <View key={br.id} style={styles.branchWrap}>
            <Text style={styles.branchTitle}>↳ {br.name} (من الكيت كات)</Text>
            {renderStationList(br.stationIds)}
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  content: { padding: 14, paddingBottom: 32, gap: 12 },
  ticketCard: {
    borderRadius: 22,
    padding: 18,
  },
  ticketTop: { alignItems: 'flex-end' },
  ticketBrand: { fontSize: 15, fontWeight: '900', color: '#FFFFFF' },
  ticketSub: { fontSize: 12, color: 'rgba(255,255,255,0.88)', marginTop: 2 },
  ticketDivider: {
    borderTopWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: 'rgba(255,255,255,0.55)',
    marginVertical: 14,
  },
  ticketMain: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  ticketTierName: { fontSize: 18, fontWeight: '900', color: '#FFFFFF' },
  ticketRange: { fontSize: 13, color: 'rgba(255,255,255,0.92)', marginTop: 2 },
  ticketPriceWrap: {
    backgroundColor: 'rgba(0,0,0,0.2)',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 14,
    alignItems: 'center',
  },
  ticketPriceNum: { fontSize: 28, fontWeight: '900', color: '#FFFFFF', lineHeight: 32 },
  ticketPriceCur: { fontSize: 11, fontWeight: '700', color: '#FFFFFF' },
  calcCard: {
    backgroundColor: COLORS.card,
    borderRadius: 18,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  counterRow: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 22,
    marginBottom: 12,
  },
  counterBtn: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: COLORS.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  counterBtnText: { fontSize: 22, fontWeight: '900', color: COLORS.primaryDark },
  counterValueBox: { alignItems: 'center', minWidth: 88 },
  counterNumber: { fontSize: 30, fontWeight: '900', color: COLORS.text },
  counterLabel: { fontSize: 11, color: COLORS.muted, fontWeight: '600' },
  toggleRow: { flexDirection: 'row-reverse', gap: 8, marginBottom: 12 },
  toggleBtn: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
  },
  toggleActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  toggleText: { fontSize: 12, fontWeight: '700', color: COLORS.muted },
  toggleActiveText: { color: '#FFFFFF' },
  tiersGrid: {
    flexDirection: 'row-reverse',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 6,
  },
  tierMini: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 5,
    backgroundColor: COLORS.bg,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
  },
  tierDot: { width: 8, height: 8, borderRadius: 4 },
  tierMiniText: { fontSize: 11, fontWeight: '700', color: COLORS.textSecondary },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.text,
    textAlign: 'right',
    marginTop: 6,
  },
  lineTabs: { flexDirection: 'row-reverse', gap: 8 },
  lineTab: {
    flex: 1,
    paddingVertical: 11,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.card,
    alignItems: 'center',
  },
  lineTabText: { fontSize: 14, fontWeight: '800', color: COLORS.text },
  lineCard: {
    backgroundColor: COLORS.card,
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  lineTitle: {
    fontSize: 15,
    fontWeight: '800',
    textAlign: 'right',
    marginBottom: 14,
  },
  stationRow: { flexDirection: 'row-reverse', alignItems: 'stretch' },
  stationIndex: { width: 22, alignItems: 'center', marginLeft: 8 },
  stationDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: 3,
    marginTop: 4,
  },
  stationStem: { width: 2.5, flex: 1, opacity: 0.38 },
  stationBody: { flex: 1, paddingBottom: 12, alignItems: 'flex-end' },
  stationTop: { flexDirection: 'row-reverse', alignItems: 'center', gap: 8 },
  stationName: { fontSize: 14, fontWeight: '700', color: COLORS.text },
  interchangeBadge: {
    backgroundColor: COLORS.accentSoft,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
  },
  interchangeText: { fontSize: 10, fontWeight: '800', color: COLORS.accentDark },
  stationNote: { fontSize: 11, color: COLORS.muted, marginTop: 2, textAlign: 'right' },
  branchWrap: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  branchTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.primaryDark,
    textAlign: 'right',
    marginBottom: 10,
  },
});
