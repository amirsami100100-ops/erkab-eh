import React, { useState } from 'react';
import {
  ScrollView,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from 'react-native';
import {
  FavoriteTrip,
  ReportType,
  TransitReport,
} from '../storage/localStore';
import { isSupabaseConfigured, submitReportToCloud } from '../services/supabase';
import { COLORS } from '../theme';

interface Props {
  favorites: FavoriteTrip[];
  reports: TransitReport[];
  onDeleteFavorite: (id: string) => void;
  onAddReport: (report: TransitReport) => void;
}

export function MoreScreen({
  favorites,
  reports,
  onDeleteFavorite,
  onAddReport,
}: Props) {
  const [type, setType] = useState<ReportType>('fare_change');
  const [routeName, setRouteName] = useState('');
  const [newFare, setNewFare] = useState('');
  const [details, setDetails] = useState('');
  const [sending, setSending] = useState(false);

  const handleSubmit = async () => {
    if (!routeName.trim() || !details.trim()) {
      Alert.alert('بيانات ناقصة', 'اكتب اسم الخط أو المحطة وتفاصيل التعديل.');
      return;
    }
    setSending(true);
    try {
      const report: TransitReport = {
        id: `rep_${Date.now()}`,
        type,
        routeName: routeName.trim(),
        newFare: newFare ? Number(newFare) : undefined,
        details: details.trim(),
        status: 'queued_offline',
        createdAt: Date.now(),
      };
      report.status = await submitReportToCloud(report);
      onAddReport(report);
      setRouteName('');
      setNewFare('');
      setDetails('');
      Alert.alert(
        report.status === 'pending_review' ? 'وصل بلاغك!' : 'اتحفظ عندك محلياً',
        report.status === 'pending_review'
          ? 'شكراً لمشاركتك! البلاغ قيد المراجعة وهينزل للناس كلها بعد الموافقة.'
          : 'مفيش اتصال بقاعدة البيانات دلوقتي — اتحفظ البلاغ في جهازك وهيتبعت أول ما يتصل.'
      );
    } finally {
      setSending(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.card}>
        <Text style={styles.title}>⭐ مشاويري المفضلة</Text>
        {favorites.length === 0 ? (
          <Text style={styles.muted}>
            لسه مفيش مشاوير محفوظة. افتح صفحة «من فين لـ فين» واضغط حفظ.
          </Text>
        ) : (
          favorites.map((f) => (
            <View key={f.id} style={styles.favRow}>
              <View style={{ flex: 1, alignItems: 'flex-end' }}>
                <Text style={styles.favTitle}>{f.label}</Text>
                <Text style={styles.favSub}>
                  {f.fromName} ← {f.toName}
                </Text>
              </View>
              <TouchableOpacity
                onPress={() => onDeleteFavorite(f.id)}
                style={styles.delBtn}
              >
                <Text style={styles.delText}>حذف</Text>
              </TouchableOpacity>
            </View>
          ))
        )}
      </View>

      <View style={styles.card}>
        <Text style={styles.title}>📣 بلّغ عن تغيير أجرة / خط جديد</Text>
        <Text style={styles.subNote}>
          {isSupabaseConfigured
            ? 'متصل بقاعدة البيانات: البلاغات تُراجع قبل نشرها لجميع المستخدمين.'
            : 'وضع العمل بدون إنترنت: البلاغات تُحفظ على جهازك حالياً لحين ربط Supabase.'}
        </Text>

        <View style={styles.typeRow}>
          {(
            [
              { key: 'fare_change', label: 'تغيير أجرة' },
              { key: 'new_route', label: 'خط جديد' },
              { key: 'pickup_note', label: 'تعديل موقف' },
            ] as { key: ReportType; label: string }[]
          ).map((item) => (
            <TouchableOpacity
              key={item.key}
              style={[styles.typeChip, type === item.key && styles.typeChipActive]}
              onPress={() => setType(item.key)}
            >
              <Text
                style={[
                  styles.typeChipText,
                  type === item.key && { color: '#FFFFFF' },
                ]}
              >
                {item.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <TextInput
          style={styles.input}
          value={routeName}
          onChangeText={setRouteName}
          placeholder="اسم الخط أو الموقف (مثلاً: رمسيس — مدينة نصر)"
          placeholderTextColor={COLORS.muted}
          textAlign="right"
        />

        {type === 'fare_change' && (
          <TextInput
            style={styles.input}
            value={newFare}
            onChangeText={setNewFare}
            placeholder="الأجرة الجديدة بالجنيه (مثلاً: 15)"
            placeholderTextColor={COLORS.muted}
            keyboardType="numeric"
            textAlign="right"
          />
        )}

        <TextInput
          style={[styles.input, { minHeight: 76, textAlignVertical: 'top' }]}
          value={details}
          onChangeText={setDetails}
          placeholder="اكتب التفاصيل أو مكان الركوب الصحيح..."
          placeholderTextColor={COLORS.muted}
          multiline
          textAlign="right"
        />

        <TouchableOpacity
          style={styles.submitBtn}
          onPress={handleSubmit}
          disabled={sending}
        >
          <Text style={styles.submitText}>
            {sending ? 'جاري الإرسال...' : 'إرسال البلاغ للمراجعة'}
          </Text>
        </TouchableOpacity>
      </View>

      {reports.length > 0 && (
        <View style={styles.card}>
          <Text style={styles.title}>بلاغاتي السابقة ({reports.length})</Text>
          {reports.map((r) => (
            <View key={r.id} style={styles.repRow}>
              <Text style={styles.repTitle}>{r.routeName}</Text>
              <Text style={styles.repDetails}>{r.details}</Text>
              <Text style={styles.repStatus}>
                {r.status === 'approved'
                  ? '✅ تم النشر'
                  : r.status === 'pending_review'
                  ? '⏳ قيد المراجعة'
                  : '💾 محفوظ محلياً (بانتظار الإنترنت)'}
              </Text>
            </View>
          ))}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  content: { padding: 16, paddingBottom: 36, gap: 14 },
  card: {
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 10,
  },
  title: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.text,
    textAlign: 'right',
  },
  subNote: { fontSize: 12, color: COLORS.muted, textAlign: 'right' },
  muted: { fontSize: 13, color: COLORS.muted, textAlign: 'right' },
  favRow: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  favTitle: { fontSize: 14, fontWeight: '700', color: COLORS.text },
  favSub: { fontSize: 12, color: COLORS.muted, marginTop: 2 },
  delBtn: {
    backgroundColor: '#FEE2E2',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  delText: { color: COLORS.danger, fontSize: 12, fontWeight: '700' },
  typeRow: { flexDirection: 'row-reverse', gap: 6 },
  typeChip: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
  },
  typeChipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  typeChipText: { fontSize: 12, fontWeight: '700', color: COLORS.text },
  input: {
    backgroundColor: COLORS.bg,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: COLORS.text,
  },
  submitBtn: {
    backgroundColor: COLORS.primary,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  submitText: { color: '#FFFFFF', fontSize: 14, fontWeight: '800' },
  repRow: {
    backgroundColor: COLORS.bg,
    borderRadius: 10,
    padding: 10,
    alignItems: 'flex-end',
    gap: 3,
  },
  repTitle: { fontSize: 14, fontWeight: '700', color: COLORS.text },
  repDetails: { fontSize: 12, color: '#334155', textAlign: 'right' },
  repStatus: { fontSize: 11, fontWeight: '700', color: COLORS.primaryDark },
});
