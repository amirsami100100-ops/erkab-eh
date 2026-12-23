import React, { useMemo, useState } from 'react';
import {
  ScrollView,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from 'react-native';
import { findRoutes, getAllPlaces, SearchPlace } from '../engine/router';
import { PlacePickerModal } from '../components/PlacePickerModal';
import { RouteResultCard } from '../components/RouteResultCard';
import { FavoriteTrip } from '../storage/localStore';
import { COLORS, SHADOWS } from '../theme';

interface Props {
  favorites: FavoriteTrip[];
  onAddFavorite: (fav: Omit<FavoriteTrip, 'id' | 'createdAt'>) => void;
}

const POPULAR_TRIPS = [
  { label: 'رمسيس ← التجمع الخامس', fromId: 'm:al_shohadaa', toId: 'h:hub_fifth_settlement' },
  { label: 'العتبة ← الحسين', fromId: 'm:attaba', toId: 'h:hub_azhar_hussein' },
  { label: 'الجيزة ← المتحف الكبير', fromId: 'm:giza', toId: 'h:hub_pyramids' },
  { label: 'السيدة عائشة ← المقطم', fromId: 'h:hub_sayeda_aisha', toId: 'h:hub_mokattam' },
  { label: 'روكسي ← مدينتي', fromId: 'h:hub_roxy', toId: 'h:hub_madinaty' },
  { label: 'المهندسين ← 6 أكتوبر', fromId: 'h:hub_mohandessin', toId: 'h:hub_october_hosary' },
  { label: 'عدلي منصور ← العاصمة الإدارية', fromId: 'm:adly_mansour', toId: 'h:hub_new_capital' },
];

export function HomeScreen({ favorites, onAddFavorite }: Props) {
  const places = useMemo(() => getAllPlaces(), []);
  const findById = (id: string) => places.find((p) => p.id === id) ?? null;

  const [fromPlace, setFromPlace] = useState<SearchPlace | null>(
    () => findById('m:al_shohadaa')
  );
  const [toPlace, setToPlace] = useState<SearchPlace | null>(
    () => findById('h:hub_fifth_settlement')
  );
  const [pickerTarget, setPickerTarget] = useState<'from' | 'to' | null>(null);

  const results = useMemo(() => {
    if (!fromPlace || !toPlace) return [];
    return findRoutes(fromPlace.id, toPlace.id);
  }, [fromPlace, toPlace]);

  const handleSwap = () => {
    setFromPlace(toPlace);
    setToPlace(fromPlace);
  };

  const handleSaveFavorite = () => {
    if (!fromPlace || !toPlace) return;
    onAddFavorite({
      label: `${fromPlace.name} ← ${toPlace.name}`,
      fromId: fromPlace.id,
      fromName: fromPlace.name,
      toId: toPlace.id,
      toName: toPlace.name,
    });
    Alert.alert('تم الحفظ ⭐', 'اتضاف المشوار لقائمة المفضلة للوصول السريع.');
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.hero}>
        <View style={styles.brandRow}>
          <View style={styles.offlinePill}>
            <Text style={styles.offlineText}>● شغال بدون نت</Text>
          </View>
          <View style={{ alignItems: 'flex-end' }}>
            <Text style={styles.brand}>اركب ايه؟</Text>
            <Text style={styles.subtitle}>
              {places.length} منطقة ومحطة مترو في القاهرة الكبرى
            </Text>
          </View>
        </View>

        <View style={[styles.searchCard, SHADOWS.floating]}>
          <View style={styles.searchBody}>
            <View style={styles.dotsCol}>
              <View style={styles.dotStart} />
              <View style={styles.dotStem} />
              <View style={styles.dotEnd} />
            </View>

            <View style={styles.inputsCol}>
              <TouchableOpacity
                style={styles.inputBox}
                onPress={() => setPickerTarget('from')}
              >
                <Text style={styles.inputLabel}>من فين؟</Text>
                <Text style={styles.inputValue} numberOfLines={1}>
                  {fromPlace ? fromPlace.name : 'اختر محطة أو منطقة البداية'}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.inputBox}
                onPress={() => setPickerTarget('to')}
              >
                <Text style={styles.inputLabel}>رايح فين؟</Text>
                <Text style={styles.inputValue} numberOfLines={1}>
                  {toPlace ? toPlace.name : 'اختر وجهتك'}
                </Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity style={styles.swapCircle} onPress={handleSwap}>
              <Text style={styles.swapIcon}>⇅</Text>
            </TouchableOpacity>
          </View>

          {fromPlace && toPlace && (
            <TouchableOpacity style={styles.favBtn} onPress={handleSaveFavorite}>
              <Text style={styles.favBtnText}>⭐ احفظ المشوار ده في المفضلة</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      <Text style={styles.sectionTitle}>أشهر مشاوير القاهرة</Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chipsRow}
      >
        {POPULAR_TRIPS.map((trip) => (
          <TouchableOpacity
            key={trip.label}
            style={styles.chip}
            onPress={() => {
              setFromPlace(findById(trip.fromId));
              setToPlace(findById(trip.toId));
            }}
          >
            <Text style={styles.chipText}>{trip.label}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {favorites.length > 0 && (
        <>
          <Text style={styles.sectionTitle}>⭐ مشاويري المفضلة</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.chipsRow}
          >
            {favorites.map((fav) => (
              <TouchableOpacity
                key={fav.id}
                style={[styles.chip, styles.favChip]}
                onPress={() => {
                  setFromPlace(findById(fav.fromId));
                  setToPlace(findById(fav.toId));
                }}
              >
                <Text style={[styles.chipText, { color: COLORS.primaryDark }]}>
                  {fav.label}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </>
      )}

      <View style={styles.resultsHeader}>
        <Text style={styles.resultsCount}>
          {results.length > 0 ? `${results.length} اقتراح` : ''}
        </Text>
        <Text style={styles.sectionTitleInline}>أحسن طريق ليك</Text>
      </View>

      {results.length === 0 ? (
        <View style={styles.emptyBox}>
          <Text style={styles.emptyText}>
            اختر منطقتين مختلفتين عشان نطلعلك أحسن مواصلة وتكلفة الرحلة.
          </Text>
        </View>
      ) : (
        results.map((r) => <RouteResultCard key={r.id} route={r} />)
      )}

      <PlacePickerModal
        visible={pickerTarget !== null}
        title={pickerTarget === 'from' ? 'اختر نقطة البداية' : 'اختر الوجهة'}
        onClose={() => setPickerTarget(null)}
        onSelect={(place) => {
          if (pickerTarget === 'from') setFromPlace(place);
          else setToPlace(place);
        }}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  content: { paddingBottom: 32 },
  hero: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 16,
    paddingTop: 18,
    paddingBottom: 22,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },
  brandRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 14,
  },
  brand: { fontSize: 28, fontWeight: '900', color: '#FFFFFF' },
  subtitle: { fontSize: 12, color: '#A7F3D0', marginTop: 2, fontWeight: '600' },
  offlinePill: {
    backgroundColor: 'rgba(255,255,255,0.16)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    marginTop: 6,
  },
  offlineText: { color: '#ECFDF5', fontSize: 11, fontWeight: '700' },
  searchCard: {
    backgroundColor: COLORS.card,
    borderRadius: 20,
    padding: 12,
    gap: 10,
  },
  searchBody: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 10,
  },
  dotsCol: { width: 14, alignItems: 'center', justifyContent: 'center', gap: 4 },
  dotStart: { width: 10, height: 10, borderRadius: 5, backgroundColor: COLORS.primaryBright },
  dotStem: { width: 2, height: 34, backgroundColor: COLORS.border },
  dotEnd: { width: 10, height: 10, borderRadius: 5, backgroundColor: COLORS.accent },
  inputsCol: { flex: 1, gap: 8 },
  inputBox: {
    backgroundColor: COLORS.cardSubtle,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 12,
    paddingVertical: 9,
    alignItems: 'flex-end',
  },
  inputLabel: { fontSize: 11, color: COLORS.muted, fontWeight: '600' },
  inputValue: {
    fontSize: 14,
    color: COLORS.text,
    fontWeight: '800',
    marginTop: 2,
  },
  swapCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: COLORS.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#6EE7B7',
  },
  swapIcon: { fontSize: 18, fontWeight: '900', color: COLORS.primaryDark },
  favBtn: {
    alignItems: 'center',
    paddingVertical: 8,
    borderRadius: 12,
    backgroundColor: COLORS.accentSoft,
  },
  favBtnText: { fontSize: 12, fontWeight: '800', color: COLORS.accentDark },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.text,
    textAlign: 'right',
    marginTop: 18,
    marginBottom: 8,
    paddingHorizontal: 16,
  },
  resultsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 18,
    marginBottom: 8,
    paddingHorizontal: 16,
  },
  sectionTitleInline: { fontSize: 15, fontWeight: '800', color: COLORS.text },
  resultsCount: { fontSize: 12, fontWeight: '700', color: COLORS.primary },
  chipsRow: { paddingHorizontal: 16, gap: 8, flexDirection: 'row-reverse' },
  chip: {
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: 999,
  },
  favChip: { backgroundColor: COLORS.primarySoft, borderColor: COLORS.primary },
  chipText: { fontSize: 12, fontWeight: '700', color: COLORS.textSecondary },
  emptyBox: {
    marginHorizontal: 16,
    padding: 22,
    borderRadius: 16,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  emptyText: { textAlign: 'center', color: COLORS.muted, fontSize: 14 },
});
