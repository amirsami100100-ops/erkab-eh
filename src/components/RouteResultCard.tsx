import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { RouteResult } from '../engine/router';
import { COLORS, MODE_META, SHADOWS } from '../theme';

interface Props {
  route: RouteResult;
}

export function RouteResultCard({ route }: Props) {
  const isCheapest = route.strategy === 'cheapest';
  const rideLegs = route.legs.filter((l) => l.type !== 'walk');

  return (
    <View style={[styles.card, SHADOWS.card]}>
      <View
        style={[
          styles.accentStrip,
          { backgroundColor: isCheapest ? COLORS.success : '#2563EB' },
        ]}
      />

      <View style={styles.cardInner}>
        <View style={styles.header}>
          <View style={styles.headerRight}>
            <View
              style={[
                styles.tag,
                { backgroundColor: isCheapest ? '#DCFCE7' : '#DBEAFE' },
              ]}
            >
              <Text
                style={[
                  styles.tagText,
                  { color: isCheapest ? '#15803D' : '#1D4ED8' },
                ]}
              >
                {isCheapest ? '💰 الأوفر' : '⚡ الأسرع'}
              </Text>
            </View>
            <Text style={styles.transfers}>
              {route.transfers === 0
                ? 'مواصلة واحدة'
                : `${route.transfers} تبديل`}
            </Text>
          </View>

          <View style={styles.statsBox}>
            <Text style={styles.price}>{route.totalFareEgp} ج.م</Text>
            <Text style={styles.time}>حوالي {route.totalDurationMin} د</Text>
          </View>
        </View>

        <View style={styles.chainBar}>
          {rideLegs.map((leg, i) => {
            const meta = MODE_META[leg.type] ?? MODE_META.walk;
            const col = leg.lineColor ?? meta.color;
            return (
              <React.Fragment key={`${leg.fromId}_${i}`}>
                <View style={[styles.chainPill, { backgroundColor: meta.bg }]}>
                  <Text style={[styles.chainText, { color: col }]}>
                    {meta.icon} {leg.label}
                  </Text>
                </View>
                {i < rideLegs.length - 1 && (
                  <Text style={styles.chainArrow}>←</Text>
                )}
              </React.Fragment>
            );
          })}
        </View>

        <View style={styles.legs}>
          {route.legs.map((leg, idx) => {
            const meta = MODE_META[leg.type] ?? MODE_META.walk;
            const dotColor = leg.lineColor ?? meta.color;
            return (
              <View key={`${leg.fromId}_${leg.toId}_${idx}`} style={styles.legRow}>
                <View style={styles.timeline}>
                  <View style={[styles.dot, { backgroundColor: dotColor }]} />
                  {idx < route.legs.length - 1 && (
                    <View style={[styles.line, { backgroundColor: dotColor }]} />
                  )}
                </View>

                <View style={styles.legBody}>
                  <View style={styles.legTop}>
                    <Text style={[styles.legTitle, { color: dotColor }]}>
                      {meta.icon} {leg.label}
                      {leg.stops ? ` (${leg.stops} محطة)` : ''}
                    </Text>
                    <View style={styles.fareChip}>
                      <Text style={styles.legFare}>
                        {leg.fareEgp > 0 ? `${leg.fareEgp} ج.م` : 'مجاني'}
                      </Text>
                    </View>
                  </View>

                  <Text style={styles.legDirection}>
                    من <Text style={styles.bold}>{leg.fromName}</Text> إلى{' '}
                    <Text style={styles.bold}>{leg.toName}</Text>
                  </Text>

                  <Text style={styles.legMeta}>
                    المدة المتوقعة: {Math.round(leg.durationMin)} دقيقة
                  </Text>

                  {leg.note ? (
                    <View style={styles.noteBox}>
                      <Text style={styles.legNote}>💡 {leg.note}</Text>
                    </View>
                  ) : null}
                </View>
              </View>
            );
          })}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.card,
    borderRadius: 20,
    marginHorizontal: 16,
    marginBottom: 14,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  accentStrip: { height: 4, width: '100%' },
  cardInner: { padding: 15 },
  header: {
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  headerRight: { flexDirection: 'row-reverse', alignItems: 'center', gap: 8 },
  tag: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999 },
  tagText: { fontSize: 12, fontWeight: '800' },
  transfers: { fontSize: 12, color: COLORS.muted, fontWeight: '600' },
  statsBox: { alignItems: 'flex-start' },
  price: { fontSize: 21, fontWeight: '900', color: COLORS.primaryDark },
  time: { fontSize: 12, color: COLORS.muted, fontWeight: '700' },
  chainBar: {
    flexDirection: 'row-reverse',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 5,
    paddingBottom: 12,
    marginBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  chainPill: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  chainText: { fontSize: 11, fontWeight: '800' },
  chainArrow: { fontSize: 12, color: COLORS.muted, fontWeight: '700' },
  legs: { gap: 2 },
  legRow: { flexDirection: 'row-reverse', alignItems: 'stretch' },
  timeline: { width: 20, alignItems: 'center', marginLeft: 8 },
  dot: { width: 11, height: 11, borderRadius: 6, marginTop: 5 },
  line: { width: 2.5, flex: 1, opacity: 0.3, marginTop: 2 },
  legBody: { flex: 1, paddingBottom: 12, alignItems: 'flex-end' },
  legTop: {
    width: '100%',
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 3,
  },
  legTitle: { fontSize: 13, fontWeight: '800' },
  fareChip: {
    backgroundColor: COLORS.cardSubtle,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
  },
  legFare: { fontSize: 11, fontWeight: '700', color: COLORS.text },
  legDirection: {
    fontSize: 14,
    color: COLORS.textSecondary,
    textAlign: 'right',
    lineHeight: 20,
  },
  bold: { fontWeight: '800', color: COLORS.text },
  legMeta: { fontSize: 11, color: COLORS.muted, marginTop: 2 },
  noteBox: {
    width: '100%',
    backgroundColor: COLORS.accentSoft,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 6,
    marginTop: 6,
  },
  legNote: { fontSize: 12, color: '#92400E', textAlign: 'right', lineHeight: 18 },
});
