import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { WebView } from 'react-native-webview';
import * as Location from 'expo-location';
import { findNearestPlaces, getAllPlaces } from '../engine/router';
import { COLORS } from '../theme';

const DEFAULT_CENTER = { lat: 30.0444, lng: 31.2357 }; // ميدان التحرير

export function MapScreen() {
  const [userCoords, setUserCoords] = useState<{ lat: number; lng: number } | null>(
    null
  );
  const [loadingGps, setLoadingGps] = useState(false);

  const places = useMemo(() => getAllPlaces(), []);
  const nearest = useMemo(() => {
    const c = userCoords ?? DEFAULT_CENTER;
    return findNearestPlaces(c.lat, c.lng, 4);
  }, [userCoords]);

  const handleLocateMe = async () => {
    setLoadingGps(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert(
          'إذن الموقع مطلوب',
          'فعّل إذن الموقع عشان نقدر نطلعلك أقرب محطة مترو أو موقف ليك.'
        );
        return;
      }
      const pos = await Location.getCurrentPositionAsync({});
      setUserCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
    } catch {
      Alert.alert('تعذّر تحديد الموقع', 'تأكد من تشغيل GPS وحاول تاني.');
    } finally {
      setLoadingGps(false);
    }
  };

  // خريطة OpenStreetMap مجانية بالكامل (Leaflet) داخل WebView — بدون أي Google Maps API!
  const mapHtml = useMemo(() => {
    const center = userCoords ?? DEFAULT_CENTER;
    const markersJson = JSON.stringify(
      places.map((p) => ({
        name: p.name,
        lat: p.lat,
        lng: p.lng,
        kind: p.kind,
        badge: p.badge,
      }))
    );
    return `<!DOCTYPE html>
<html dir="rtl">
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0" />
  <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
  <style>
    html, body, #map { margin: 0; padding: 0; height: 100%; width: 100%; font-family: sans-serif; }
  </style>
</head>
<body>
  <div id="map"></div>
  <script>
    const map = L.map('map').setView([${center.lat}, ${center.lng}], ${userCoords ? 14 : 12});
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap'
    }).addTo(map);
    const markers = ${markersJson};
    markers.forEach(m => {
      L.circleMarker([m.lat, m.lng], {
        radius: m.kind === 'metro' ? 6 : 8,
        color: '#ffffff',
        weight: 2,
        fillColor: m.kind === 'metro' ? '#0F766E' : '#D97706',
        fillOpacity: 0.92
      }).addTo(map).bindPopup('<b>' + m.name + '</b><br/>' + m.badge);
    });
    ${
      userCoords
        ? `L.circleMarker([${userCoords.lat}, ${userCoords.lng}], { radius: 9, color: '#fff', weight: 3, fillColor: '#2563EB', fillOpacity: 1 }).addTo(map).bindPopup('موقعك الحالي').openPopup();`
        : ''
    }
  </script>
</body>
</html>`;
  }, [places, userCoords]);

  return (
    <View style={styles.container}>
      <View style={styles.mapWrap}>
        <WebView source={{ html: mapHtml }} style={{ flex: 1 }} />
        <TouchableOpacity
          style={styles.gpsBtn}
          onPress={handleLocateMe}
          disabled={loadingGps}
        >
          {loadingGps ? (
            <ActivityIndicator color="#FFFFFF" size="small" />
          ) : (
            <Text style={styles.gpsText}>📍 حدّد أقرب محطة لموقعي</Text>
          )}
        </TouchableOpacity>
      </View>

      <View style={styles.sheet}>
        <Text style={styles.sheetTitle}>
          {userCoords ? 'أقرب محطات لموقعك' : 'محطات قريبة من وسط البلد (التحرير)'}
        </Text>
        {nearest.map(({ place, km }) => (
          <View key={place.id} style={styles.nearRow}>
            <View style={{ alignItems: 'flex-end', flex: 1 }}>
              <Text style={styles.nearName}>{place.name}</Text>
              <Text style={styles.nearBadge}>{place.badge}</Text>
            </View>
            <Text style={styles.nearDist}>{km.toFixed(1)} كم</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  mapWrap: { flex: 1, position: 'relative' },
  gpsBtn: {
    position: 'absolute',
    bottom: 14,
    right: 14,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 999,
    elevation: 4,
  },
  gpsText: { color: '#FFFFFF', fontSize: 13, fontWeight: '700' },
  sheet: {
    backgroundColor: COLORS.card,
    padding: 14,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  sheetTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.text,
    textAlign: 'right',
    marginBottom: 8,
  },
  nearRow: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 7,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  nearName: { fontSize: 14, fontWeight: '600', color: COLORS.text },
  nearBadge: { fontSize: 11, color: COLORS.muted },
  nearDist: { fontSize: 13, fontWeight: '700', color: COLORS.primaryDark },
});
