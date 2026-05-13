import { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator, Alert } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import ScreenHeader from '../../../src/components/common/ScreenHeader';
import Button from '../../../src/components/common/Button';
import { Colors } from '../../../constants/Colors';
import { getSIPDetailApi } from '../../../src/api/sips';

export default function SIPDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    getSIPDetailApi(id)
      .then((res) => {
        console.log('SIP DETAIL:', JSON.stringify(res.data, null, 2));
        setData(res.data?.data || res.data);
      })
      .catch((err) => {
        console.error('SIP DETAIL ERROR:', JSON.stringify(err?.response?.data, null, 2));
        setData(DEMO);
      })
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return (
    <SafeAreaView style={styles.safe}>
      <ScreenHeader title="SIP Detail" />
      <View style={styles.center}><ActivityIndicator size="large" color={Colors.primary} /></View>
    </SafeAreaView>
  );

  const d = data || DEMO;

  return (
    <SafeAreaView style={styles.safe}>
      <ScreenHeader title="SIP Detail" />
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Fund Header */}
        <View style={styles.fundHeader}>
          <View style={styles.fundLogo}>
            <Text style={styles.fundLogoText}>{(d.schemeName || 'F').charAt(0)}</Text>
          </View>
          <Text style={styles.fundName}>{d.schemeName || d.SchemeName}</Text>
          <Text style={styles.fundMeta}>{d.category || d.Category}</Text>
        </View>

        {/* SIP Info */}
        <View style={styles.card}>
          <View style={styles.row}><Text style={styles.label}>SIP Amount</Text><Text style={styles.value}>₹{(d.amount || d.Amount || 0).toLocaleString('en-IN')}</Text></View>
          <View style={styles.row}><Text style={styles.label}>SIP Date</Text><Text style={styles.value}>{d.sipDay || d.SIPDay} of every month</Text></View>
          <View style={styles.row}><Text style={styles.label}>Start Date</Text><Text style={styles.value}>{d.startDate || d.StartDate || '—'}</Text></View>
          <View style={styles.row}><Text style={styles.label}>End Date</Text><Text style={styles.value}>{d.endDate || d.EndDate || 'Until Cancelled'}</Text></View>
          <View style={styles.row}><Text style={styles.label}>Folio No.</Text><Text style={styles.value}>{d.folioNo || d.FolioNo || '—'}</Text></View>
          <View style={styles.row}><Text style={styles.label}>Status</Text><Text style={[styles.value, styles.statusActive]}>Active</Text></View>
        </View>

        {/* Performance */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Performance</Text>
          <View style={styles.row}><Text style={styles.label}>Invested</Text><Text style={styles.value}>₹{(d.invested || d.Invested || 0).toLocaleString('en-IN')}</Text></View>
          <View style={styles.row}><Text style={styles.label}>Current Value</Text><Text style={styles.value}>₹{(d.currentValue || d.CurrentValue || 0).toLocaleString('en-IN')}</Text></View>
          <View style={styles.row}>
            <Text style={styles.label}>Returns</Text>
            <Text style={[styles.value, (d.returns || 0) >= 0 ? styles.positive : styles.negative]}>
              {(d.returns || 0) >= 0 ? '+' : ''}₹{Math.abs(d.returns || 0).toLocaleString('en-IN')}
            </Text>
          </View>
          <View style={styles.row}><Text style={styles.label}>XIRR</Text><Text style={[styles.value, styles.positive]}>{d.xirr || 0}%</Text></View>
        </View>

        {/* Actions */}
        <View style={styles.actionBlock}>
          <Button
            title="STEP-UP SIP"
            onPress={() => router.push(`/(main)/sips/step-up/${d.sipId || id}`)}
            style={styles.actionBtn}
          />
          <Button
            title="CANCEL SIP"
            onPress={() => router.push(`/(main)/sips/cancel-reason/${d.sipId || id}`)}
            variant="outline"
            style={[styles.actionBtn, styles.cancelBtn]}
          />
        </View>

        <View style={{ height: 20 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const DEMO = {
  schemeName: 'SBI Gold Direct Plan-Growth',
  category: 'Equity Small Cap',
  amount: 2500,
  sipDay: 10,
  startDate: '01-Jan-2025',
  endDate: 'Until Cancelled',
  folioNo: '12345678',
  invested: 12500,
  currentValue: 13800,
  returns: 1300,
  xirr: 14.2,
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  fundHeader: { backgroundColor: Colors.primary, padding: 20, alignItems: 'center' },
  fundLogo: { width: 52, height: 52, borderRadius: 26, backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center', marginBottom: 10 },
  fundLogoText: { fontSize: 22, fontWeight: '700', color: Colors.white },
  fundName: { fontSize: 16, fontWeight: '700', color: Colors.white, textAlign: 'center', marginBottom: 4 },
  fundMeta: { fontSize: 12, color: 'rgba(255,255,255,0.7)' },
  card: { backgroundColor: Colors.white, padding: 16, marginBottom: 8 },
  sectionTitle: { fontSize: 14, fontWeight: '700', color: Colors.primary, marginBottom: 12, textTransform: 'uppercase', letterSpacing: 0.5 },
  row: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: Colors.divider },
  label: { fontSize: 13, color: Colors.textSecondary },
  value: { fontSize: 13, fontWeight: '600', color: Colors.textPrimary },
  statusActive: { color: Colors.green },
  positive: { color: Colors.green },
  negative: { color: Colors.red },
  actionBlock: { padding: 16, gap: 10 },
  actionBtn: {},
  cancelBtn: { borderColor: Colors.red },
});
