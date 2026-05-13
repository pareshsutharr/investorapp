import { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../../../../constants/Colors';
import { getFundDetailApi } from '../../../../src/api/funds';
import Button from '../../../../src/components/common/Button';
import LoadingView from '../../../../src/components/common/LoadingView';

const PERIODS = ['1M', '6M', '1Y', '3Y', '5Y', 'ALL'];

export default function FundDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [loading, setLoading] = useState(true);
  const [fund, setFund] = useState<any>(null);
  const [activePeriod, setActivePeriod] = useState('1M');

  useEffect(() => {
    getFundDetailApi(id)
      .then((res) => setFund(res.data?.data || DEMO_FUND))
      .catch(() => setFund(DEMO_FUND))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <LoadingView />;
  const f = fund || DEMO_FUND;

  return (
    <SafeAreaView style={styles.safe}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={Colors.textPrimary} />
        </TouchableOpacity>
        <View style={styles.headerIcons}>
          <Ionicons name="cart-outline" size={22} color={Colors.textPrimary} />
          <Ionicons name="bookmark-outline" size={22} color={Colors.textPrimary} style={{ marginLeft: 16 }} />
          <Ionicons name="search-outline" size={22} color={Colors.textPrimary} style={{ marginLeft: 16 }} />
        </View>
      </View>

      {/* Fund title row */}
      <View style={styles.fundTitle}>
        <View style={styles.fundLogo}>
          <Text style={styles.fundLogoText}>{f.schemeName?.charAt(0) || 'F'}</Text>
        </View>
        <View style={styles.fundMeta}>
          <Text style={styles.fundName}>{f.schemeName}</Text>
          <Text style={styles.fundCategory}>{f.riskLevel} • Equity • {f.subCategory}</Text>
        </View>
        <Ionicons name="chevron-forward" size={18} color={Colors.textTertiary} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Returns */}
        <View style={styles.returnsRow}>
          <Text style={[styles.returnBig, (f.returns1Y || 0) >= 0 ? styles.positive : styles.negative]}>
            {(f.returns1Y || 0).toFixed(2)}% 1Y return
          </Text>
          <Text style={styles.returnDay}>-0.24% 1D</Text>
        </View>

        {/* Chart placeholder */}
        <View style={styles.chartPlaceholder}>
          <Text style={styles.chartText}>📈 Chart will render here</Text>
        </View>

        {/* Period selector */}
        <View style={styles.periods}>
          {PERIODS.map((p) => (
            <TouchableOpacity
              key={p}
              style={[styles.periodBtn, activePeriod === p && styles.periodActive]}
              onPress={() => setActivePeriod(p)}
            >
              <Text style={[styles.periodText, activePeriod === p && styles.periodTextActive]}>{p}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Stats card */}
        <View style={styles.statsCard}>
          {[
            { label: 'Invested', value: `₹${f.invested?.toLocaleString('en-IN') || '0'}`, right: `Total returns\n${f.totalReturns || '9.15%'}` },
          ].map((_, i) => (
            <View key={i} style={styles.statsRow}>
              <View><Text style={styles.statLabel}>Invested</Text><Text style={styles.statValue}>₹{f.invested?.toLocaleString('en-IN') || '2,602'}</Text></View>
              <View style={styles.statRight}><Text style={styles.statLabel}>Total returns</Text><Text style={[styles.statValue, styles.positive]}>{f.totalReturnsPercent || '9.15%'}</Text></View>
            </View>
          ))}
          <View style={styles.divider} />
          {[
            { l: 'NAV 29-Apr-2025', v: `₹${f.nav || '4,789.29'}`, l2: 'Rating', v2: `${f.rating || 5}` },
            { l: 'Min. SIP Amount', v: `₹${f.minSIP || '100'}`, l2: 'Fund size', v2: `₹${f.fundSize || '39,676 Cr'}` },
          ].map((row, i) => (
            <View key={i} style={styles.statsRow}>
              <View><Text style={styles.statLabel}>{row.l}</Text><Text style={styles.statValue}>{row.v}</Text></View>
              <View style={styles.statRight}><Text style={styles.statLabel}>{row.l2}</Text><Text style={styles.statValue}>{row.v2}</Text></View>
            </View>
          ))}
        </View>

        {/* Return calculator accordion */}
        <TouchableOpacity style={styles.accordion}>
          <Text style={styles.accordionLabel}>Return calculator</Text>
          <Ionicons name="chevron-down" size={18} color={Colors.textPrimary} />
        </TouchableOpacity>

        <TouchableOpacity style={styles.accordion}>
          <Text style={styles.accordionLabel}>Holdings ({f.holdingsCount || 99})</Text>
          <Ionicons name="chevron-down" size={18} color={Colors.textPrimary} />
        </TouchableOpacity>

        <View style={{ height: 80 }} />
      </ScrollView>

      {/* Bottom actions */}
      <View style={styles.bottomActions}>
        <Button
          title="One-time"
          onPress={() => router.push(`/(main)/home/invest/one-time/${id}`)}
          variant="primary"
          style={styles.actionBtn}
        />
        <Button
          title="Start SIP"
          onPress={() => router.push(`/(main)/home/invest/sip/${id}`)}
          variant="secondary"
          style={styles.actionBtn}
        />
      </View>
    </SafeAreaView>
  );
}

const DEMO_FUND = {
  schemeName: 'SBI Gold Direct Plan-Growth',
  riskLevel: 'Very High Risk',
  subCategory: 'Mid Cap',
  returns1Y: 14.38,
  invested: 2602,
  totalReturnsPercent: '+9.15%',
  nav: '4,789.29',
  rating: 5,
  minSIP: '100',
  fundSize: '39,676 Cr',
  holdingsCount: 99,
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.white },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12 },
  backBtn: { padding: 4 },
  headerIcons: { flexDirection: 'row', alignItems: 'center' },
  fundTitle: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingBottom: 12, borderBottomWidth: 1, borderBottomColor: Colors.divider },
  fundLogo: { width: 40, height: 40, borderRadius: 20, backgroundColor: Colors.primary, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  fundLogoText: { color: Colors.white, fontWeight: '700', fontSize: 18 },
  fundMeta: { flex: 1 },
  fundName: { fontSize: 14, fontWeight: '700', color: Colors.textPrimary },
  fundCategory: { fontSize: 12, color: Colors.textSecondary },
  returnsRow: { paddingHorizontal: 16, paddingVertical: 12 },
  returnBig: { fontSize: 22, fontWeight: '700' },
  returnDay: { fontSize: 13, color: Colors.red, marginTop: 2 },
  chartPlaceholder: { height: 140, backgroundColor: Colors.background, marginHorizontal: 16, borderRadius: 10, alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  chartText: { fontSize: 14, color: Colors.textTertiary },
  periods: { flexDirection: 'row', justifyContent: 'space-around', marginHorizontal: 16, marginBottom: 16 },
  periodBtn: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20 },
  periodActive: { backgroundColor: Colors.background, borderWidth: 1, borderColor: Colors.primary },
  periodText: { fontSize: 13, color: Colors.textSecondary },
  periodTextActive: { color: Colors.primary, fontWeight: '700' },
  statsCard: { marginHorizontal: 16, backgroundColor: Colors.background, borderRadius: 10, padding: 14, marginBottom: 12 },
  statsRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
  statRight: { alignItems: 'flex-end' },
  statLabel: { fontSize: 12, color: Colors.textSecondary, marginBottom: 2 },
  statValue: { fontSize: 14, fontWeight: '600', color: Colors.textPrimary },
  positive: { color: Colors.green },
  negative: { color: Colors.red },
  divider: { height: 1, backgroundColor: Colors.divider, marginBottom: 12 },
  accordion: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: Colors.divider },
  accordionLabel: { fontSize: 14, fontWeight: '600', color: Colors.textPrimary },
  bottomActions: { flexDirection: 'row', gap: 12, padding: 16, borderTopWidth: 1, borderTopColor: Colors.divider, backgroundColor: Colors.white },
  actionBtn: { flex: 1 },
});
