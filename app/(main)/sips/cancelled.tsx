import { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import ScreenHeader from '../../../src/components/common/ScreenHeader';
import { Colors } from '../../../constants/Colors';
import { getCancelledSIPsApi } from '../../../src/api/sips';

export default function CancelledSIPsScreen() {
  const [sips, setSips] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getCancelledSIPsApi()
      .then((res) => {
        console.log('CANCELLED SIPS:', JSON.stringify(res.data, null, 2));
        const list = res.data?.data || res.data?.Data || (Array.isArray(res.data) ? res.data : []);
        setSips(list);
      })
      .catch((err) => {
        console.error('CANCELLED SIPS ERROR:', JSON.stringify(err?.response?.data, null, 2));
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <SafeAreaView style={styles.safe}>
      <ScreenHeader title="Cancelled SIPs" />
      {loading ? (
        <View style={styles.center}><ActivityIndicator size="large" color={Colors.primary} /></View>
      ) : sips.length === 0 ? (
        <View style={styles.center}>
          <Text style={styles.emptyIcon}>✅</Text>
          <Text style={styles.emptyTitle}>No cancelled SIPs</Text>
          <Text style={styles.emptySubtitle}>All your SIPs are active.</Text>
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.container}>
          {sips.map((s: any, i: number) => (
            <View key={i} style={styles.card}>
              <View style={styles.cardHeader}>
                <View style={styles.logo}>
                  <Text style={styles.logoText}>{(s.schemeName || s.SchemeName || 'F').charAt(0)}</Text>
                </View>
                <View style={styles.info}>
                  <Text style={styles.schemeName}>{s.schemeName || s.SchemeName}</Text>
                  <Text style={styles.amount}>₹{(s.amount || s.Amount || 0).toLocaleString('en-IN')} / month</Text>
                </View>
                <View style={styles.cancelledBadge}>
                  <Text style={styles.cancelledText}>Cancelled</Text>
                </View>
              </View>
              <View style={styles.metaRow}>
                <Text style={styles.meta}>Started: {s.startDate || s.StartDate || '—'}</Text>
                <Text style={styles.meta}>Cancelled: {s.cancelDate || s.CancelDate || '—'}</Text>
              </View>
              {(s.cancelReason || s.CancelReason) ? (
                <Text style={styles.reason}>Reason: {s.cancelReason || s.CancelReason}</Text>
              ) : null}
            </View>
          ))}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  emptyIcon: { fontSize: 48, marginBottom: 12 },
  emptyTitle: { fontSize: 16, fontWeight: '700', color: Colors.textPrimary, marginBottom: 8 },
  emptySubtitle: { fontSize: 13, color: Colors.textSecondary },
  container: { padding: 16 },
  card: { backgroundColor: Colors.white, borderRadius: 10, padding: 14, marginBottom: 10 },
  cardHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  logo: { width: 36, height: 36, borderRadius: 18, backgroundColor: Colors.border, alignItems: 'center', justifyContent: 'center', marginRight: 10 },
  logoText: { fontWeight: '700', color: Colors.textSecondary },
  info: { flex: 1 },
  schemeName: { fontSize: 14, fontWeight: '600', color: Colors.textPrimary },
  amount: { fontSize: 12, color: Colors.textSecondary },
  cancelledBadge: { backgroundColor: Colors.red + '22', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 4 },
  cancelledText: { fontSize: 11, fontWeight: '700', color: Colors.red },
  metaRow: { flexDirection: 'row', justifyContent: 'space-between' },
  meta: { fontSize: 12, color: Colors.textTertiary },
  reason: { fontSize: 12, color: Colors.textSecondary, marginTop: 4, fontStyle: 'italic' },
});
