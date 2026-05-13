import { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import ScreenHeader from '../../../../src/components/common/ScreenHeader';
import Button from '../../../../src/components/common/Button';
import { Colors } from '../../../../constants/Colors';
import { getInvestmentDetailApi } from '../../../../src/api/portfolio';

function StatBox({ label, value, color }: { label: string; value: string; color?: string }) {
  return (
    <View style={styles.statBox}>
      <Text style={styles.statLabel}>{label}</Text>
      <Text style={[styles.statValue, color ? { color } : null]}>{value}</Text>
    </View>
  );
}

export default function InvestmentDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    getInvestmentDetailApi(id)
      .then((res) => {
        console.log('INVESTMENT DETAIL:', JSON.stringify(res.data, null, 2));
        setData(res.data?.data || res.data);
      })
      .catch((err) => {
        console.error('INVESTMENT DETAIL ERROR:', JSON.stringify(err?.response?.data, null, 2));
        setData(DEMO);
      })
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return (
    <SafeAreaView style={styles.safe}>
      <ScreenHeader title="Investment Detail" />
      <View style={styles.center}><ActivityIndicator size="large" color={Colors.primary} /></View>
    </SafeAreaView>
  );

  const d = data || DEMO;

  return (
    <SafeAreaView style={styles.safe}>
      <ScreenHeader title="Investment Detail" />
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Fund Header */}
        <View style={styles.fundHeader}>
          <View style={styles.fundLogo}>
            <Text style={styles.fundLogoText}>{(d.schemeName || 'F').charAt(0)}</Text>
          </View>
          <Text style={styles.fundName}>{d.schemeName || d.SchemeName}</Text>
          <Text style={styles.fundCategory}>{d.category || d.Category} · {d.investType || d.InvestType}</Text>
        </View>

        {/* Stats */}
        <View style={styles.statsRow}>
          <StatBox label="Current Value" value={`₹${(d.currentValue || 0).toLocaleString('en-IN')}`} />
          <StatBox label="Invested" value={`₹${(d.invested || 0).toLocaleString('en-IN')}`} />
          <StatBox
            label="Returns"
            value={`${(d.returns || 0) >= 0 ? '+' : ''}₹${Math.abs(d.returns || 0).toLocaleString('en-IN')}`}
            color={(d.returns || 0) >= 0 ? Colors.green : Colors.red}
          />
          <StatBox label="XIRR" value={`${d.xirr || 0}%`} color={Colors.primary} />
        </View>

        {/* Folio / NAV */}
        <View style={styles.card}>
          <View style={styles.infoRow}><Text style={styles.infoLabel}>Folio No.</Text><Text style={styles.infoValue}>{d.folioNo || d.FolioNo || '—'}</Text></View>
          <View style={styles.infoRow}><Text style={styles.infoLabel}>Units</Text><Text style={styles.infoValue}>{d.units || d.Units || '—'}</Text></View>
          <View style={styles.infoRow}><Text style={styles.infoLabel}>NAV</Text><Text style={styles.infoValue}>₹{d.nav || d.NAV || '—'}</Text></View>
          <View style={styles.infoRow}><Text style={styles.infoLabel}>NAV Date</Text><Text style={styles.infoValue}>{d.navDate || d.NAVDate || '—'}</Text></View>
          <View style={styles.infoRow}><Text style={styles.infoLabel}>Purchase Date</Text><Text style={styles.infoValue}>{d.purchaseDate || d.PurchaseDate || '—'}</Text></View>
        </View>

        {/* Actions */}
        <View style={styles.actionRow}>
          <Button
            title="BUY MORE"
            onPress={() => router.push(`/(main)/home/invest/one-time/${d.schemeCode || id}`)}
            style={styles.actionBtn}
          />
          <Button
            title="REDEEM"
            onPress={() => router.push(`/(main)/dashboard/redeem/${d.folioNo || id}`)}
            variant="outline"
            style={styles.actionBtn}
          />
        </View>

        <View style={{ height: 20 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const DEMO = {
  schemeName: 'SBI Gold Direct Plan-Growth',
  category: 'Equity',
  investType: 'One Time',
  currentValue: 5200,
  invested: 5000,
  returns: 200,
  xirr: 8.5,
  folioNo: '12345678',
  units: '12.345',
  nav: '421.56',
  navDate: '12-May-2026',
  purchaseDate: '01-Jan-2026',
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  fundHeader: { backgroundColor: Colors.primary, padding: 20, alignItems: 'center' },
  fundLogo: { width: 52, height: 52, borderRadius: 26, backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center', marginBottom: 10 },
  fundLogoText: { fontSize: 22, fontWeight: '700', color: Colors.white },
  fundName: { fontSize: 16, fontWeight: '700', color: Colors.white, textAlign: 'center', marginBottom: 4 },
  fundCategory: { fontSize: 12, color: 'rgba(255,255,255,0.7)' },
  statsRow: { flexDirection: 'row', flexWrap: 'wrap', backgroundColor: Colors.white, paddingHorizontal: 8, paddingVertical: 4, marginBottom: 8 },
  statBox: { width: '50%', padding: 12 },
  statLabel: { fontSize: 11, color: Colors.textTertiary, marginBottom: 2 },
  statValue: { fontSize: 15, fontWeight: '700', color: Colors.textPrimary },
  card: { backgroundColor: Colors.white, padding: 16, marginBottom: 8 },
  infoRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: Colors.divider },
  infoLabel: { fontSize: 13, color: Colors.textSecondary },
  infoValue: { fontSize: 13, fontWeight: '600', color: Colors.textPrimary },
  actionRow: { flexDirection: 'row', gap: 12, padding: 16 },
  actionBtn: { flex: 1 },
});
