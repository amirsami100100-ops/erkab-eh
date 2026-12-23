import React, { useMemo, useState } from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  FlatList,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
} from 'react-native';
import { SearchPlace, searchPlaces } from '../engine/router';
import { CairoZone, ZONE_LABELS } from '../data/transitRoutes';
import { COLORS } from '../theme';

interface Props {
  visible: boolean;
  title: string;
  onClose: () => void;
  onSelect: (place: SearchPlace) => void;
}

type FilterKey = 'all' | 'metro' | CairoZone;

const ZONE_FILTERS: { key: FilterKey; label: string }[] = [
  { key: 'all', label: 'الكل' },
  { key: 'metro', label: '🚇 المترو' },
  { key: 'central', label: ZONE_LABELS.central },
  { key: 'east', label: ZONE_LABELS.east },
  { key: 'north', label: ZONE_LABELS.north },
  { key: 'south', label: ZONE_LABELS.south },
  { key: 'giza', label: ZONE_LABELS.giza },
  { key: 'new_cities', label: ZONE_LABELS.new_cities },
];

export function PlacePickerModal({
  visible,
  title,
  onClose,
  onSelect,
}: Props) {
  const [query, setQuery] = useState('');
  const [zone, setZone] = useState<FilterKey>('all');

  const filtered = useMemo(() => searchPlaces(query, zone), [query, zone]);

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>{title}</Text>
          <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
            <Text style={styles.closeText}>إغلاق ✕</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.searchWrap}>
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="ابحث باسم المنطقة، المحطة، أو معلم (مثلاً: روكسي، الحسين، AUC)"
            placeholderTextColor={COLORS.muted}
            style={styles.input}
            textAlign="right"
            autoFocus
          />

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filterRow}
          >
            {ZONE_FILTERS.map((f) => {
              const active = zone === f.key;
              return (
                <TouchableOpacity
                  key={f.key}
                  style={[styles.filterChip, active && styles.filterChipActive]}
                  onPress={() => setZone(f.key)}
                >
                  <Text
                    style={[
                      styles.filterText,
                      active && styles.filterTextActive,
                    ]}
                  >
                    {f.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        <FlatList
          data={filtered}
          keyExtractor={(item) => item.id}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ paddingBottom: 28 }}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.row}
              onPress={() => {
                onSelect(item);
                setQuery('');
                onClose();
              }}
            >
              <View
                style={[
                  styles.iconCircle,
                  {
                    backgroundColor:
                      item.kind === 'metro' ? '#DBEAFE' : COLORS.accentSoft,
                  },
                ]}
              >
                <Text style={{ fontSize: 15 }}>
                  {item.kind === 'metro' ? '🚇' : '📍'}
                </Text>
              </View>
              <View style={styles.rowMain}>
                <Text style={styles.placeName}>{item.name}</Text>
                <Text style={styles.placeArea}>
                  {item.area} • {item.badge}
                </Text>
              </View>
            </TouchableOpacity>
          )}
          ListEmptyComponent={
            <Text style={styles.empty}>
              مفيش نتائج مطابقة. جرّب كلمة تانية أو اختار منطقة من الفلاتر فوق.
            </Text>
          }
        />
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  header: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: COLORS.primary,
  },
  title: { fontSize: 17, fontWeight: '800', color: '#FFFFFF' },
  closeBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.18)',
  },
  closeText: { fontSize: 13, color: '#FFFFFF', fontWeight: '700' },
  searchWrap: {
    paddingTop: 12,
    paddingBottom: 10,
    backgroundColor: COLORS.card,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    gap: 10,
  },
  input: {
    marginHorizontal: 14,
    backgroundColor: COLORS.bg,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
    color: COLORS.text,
  },
  filterRow: { paddingHorizontal: 14, gap: 6, flexDirection: 'row-reverse' },
  filterChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: COLORS.bg,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  filterChipActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  filterText: { fontSize: 12, fontWeight: '700', color: COLORS.textSecondary },
  filterTextActive: { color: '#FFFFFF' },
  row: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 13,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    backgroundColor: COLORS.card,
    gap: 12,
  },
  iconCircle: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowMain: { flex: 1, alignItems: 'flex-end' },
  placeName: { fontSize: 15, fontWeight: '700', color: COLORS.text, textAlign: 'right' },
  placeArea: { fontSize: 12, color: COLORS.muted, marginTop: 2, textAlign: 'right' },
  empty: {
    textAlign: 'center',
    color: COLORS.muted,
    marginTop: 48,
    paddingHorizontal: 28,
    fontSize: 14,
  },
});
