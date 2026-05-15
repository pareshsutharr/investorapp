import { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, Image,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../../../constants/Colors';
import { getDashboardApi } from '../../../src/api/portfolio';
import { useAuthStore } from '../../../src/store/authStore';
import LoadingView from '../../../src/components/common/LoadingView';
import Button from '../../../src/components/common/Button';
import { useAppColors } from '../../../src/theme/appTheme';

export default function DashboardScreen() {
  const router = useRouter();
  const { user } = useAuthStore();
  const colors = useAppColors();
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    getDashboardApi()
      .then((res) => setData(res.data))
      .catch(() => setData(DEMO_DATA))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingView />;

  const d = data || DEMO_DATA;

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: colors.white }]}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={22} color={colors.textPrimary} />
        </TouchableOpacity>
        <Image source={require('../../../assets/images/icon.png')} style={styles.logo} resizeMode="contain" />
        <View style={styles.headerRight}>
          <TouchableOpacity style={styles.iconBtn}>
            <Ionicons name="search-outline" size={22} color={colors.textPrimary} />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => router.push('/profile')} style={styles.iconBtn}>
            <View style={[styles.avatar, { backgroundColor: colors.inputBg }]}>
              <Text style={[styles.avatarText, { color: colors.textPrimary }]}>{user?.initials || 'U'}</Text>
            </View>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Orders */}
        {d.orders?.length > 0 && (
          <View style={[styles.section, { backgroundColor: colors.white }]}>
            <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Orders ({d.orders.length})</Text>
            {d.orders.map((o: any, i: number) => (
              <View key={i} style={styles.orderRow}>
                <View style={[styles.orderLogo, { backgroundColor: colors.primary }]}>
                  <Text style={styles.orderLogoText}>{o.schemeName?.charAt(0) || 'F'}</Text>
                </View>
                <View style={styles.orderInfo}>
                  <Text style={[styles.orderName, { color: colors.textPrimary }]}>{o.schemeName}</Text>
                  <Text style={[styles.orderType, { color: colors.textSecondary }]}>{o.orderType}</Text>
                </View>
                <View style={styles.orderAmtCol}>
                  <Text style={[styles.orderAmt, { color: colors.green }]}>₹ {o.amount?.toLocaleString('en-IN')}</Text>
                  <Text style={[styles.orderStatus, { color: colors.textTertiary }]}>{o.status}</Text>
                </View>
              </View>
            ))}
            <Button title="All Orders >" onPress={() => router.push('/(main)/dashboard/orders')} variant="primary" style={styles.allOrdersBtn} />
          </View>
        )}

        {/* Investments / Holdings */}
        <View style={[styles.section, { backgroundColor: colors.white }]}>
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Investments</Text>
          <View style={[styles.holdingsCard, { backgroundColor: colors.inputBg }]}>
            <View style={styles.holdingsHeader}>
              <Text style={[styles.holdingsLabel, { color: colors.textPrimary }]}>HOLDINGS ({d.holdingsCount || 0})</Text>
              <View style={styles.holdingsActions}>
                <Ionicons name="eye-outline" size={20} color={colors.textSecondary} />
                <Ionicons name="trending-up-outline" size={20} color={colors.textSecondary} style={{ marginLeft: 12 }} />
              </View>
            </View>
            <Text style={[styles.currentValue, { color: colors.textPrimary }]}>₹ {d.currentValue?.toLocaleString('en-IN') || '0'}</Text>

            <View style={styles.statsGrid}>
              {[
                { label: '1D Returns', value: d.returns1D, isAmt: true },
                { label: 'Total returns', value: d.totalReturns, isAmt: true },
                { label: 'Invested', value: d.invested, isAmt: true },
                { label: 'XIRR', value: d.xirr, isAmt: false },
              ].map((s) => (
                <View key={s.label} style={styles.statRow}>
                  <Text style={[styles.statLabel, { color: colors.textSecondary }]}>{s.label}</Text>
                  <Text style={[styles.statValue, { color: (s.value || 0) < 0 ? colors.red : colors.green }]}>
                    {s.isAmt
                      ? `${(s.value || 0) < 0 ? '-' : '+'}₹${Math.abs(s.value || 0).toLocaleString('en-IN')}`
                      : `${s.value || 0}%`}
                  </Text>
                </View>
              ))}
            </View>
          </View>

          {/* Holdings list */}
          <View style={styles.holdingsList}>
            {(d.holdings || DEMO_HOLDINGS).map((h: any, i: number) => (
              <TouchableOpacity
                key={i}
                style={[styles.holdingRow, { borderBottomColor: colors.divider }]}
                onPress={() => router.push(`/(main)/dashboard/investment/${h.folioNo || i}`)}
              >
                <View style={styles.holdingInfo}>
                  <Text style={[styles.holdingName, { color: colors.textPrimary }]}>{h.schemeName}</Text>
                  <Text style={[styles.holdingType, { color: colors.textSecondary }]}>{h.investType}</Text>
                </View>
                <View style={styles.holdingAmts}>
                  <Text style={[styles.holdingCurrent, { color: colors.green }]}>₹ {h.currentValue?.toLocaleString('en-IN')}</Text>
                  <Text style={[styles.holdingInvested, { color: colors.textSecondary }]}>₹ {h.invested?.toLocaleString('en-IN')}</Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>

          <Button title="Start a SIP" onPress={() => router.push('/(main)/home/all-funds')} variant="secondary" style={styles.sipBtn} />
        </View>

        <View style={{ height: 20 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const DEMO_DATA = {
  orders: [{ schemeName: 'SBI Gold Direct Plan-Growth', orderType: 'One Time', amount: 5000, status: 'Initiated' }],
  holdingsCount: 5,
  currentValue: 5000,
  returns1D: -19.37,
  totalReturns: -529,
  invested: 5000,
  xirr: -0.11,
  holdings: [
    { schemeName: 'SBI Gold Direct Plan-Growth', investType: 'One Time', currentValue: 10000, invested: 5000 },
    { schemeName: 'Tata Digital India Fund', investType: 'SIP', currentValue: 18000, invested: 2000 },
    { schemeName: 'Tata Infrastructure Direct', investType: 'SIP', currentValue: 40000, invested: 4000 },
  ],
};

const DEMO_HOLDINGS = DEMO_DATA.holdings;

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 10, backgroundColor: Colors.white },
  logo: { width: 100, height: 36, flex: 1 },
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  iconBtn: { padding: 4 },
  avatar: { width: 32, height: 32, borderRadius: 16, backgroundColor: Colors.border, alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontSize: 11, fontWeight: '700', color: Colors.primary },
  section: { backgroundColor: Colors.white, marginBottom: 8, padding: 16 },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: Colors.textPrimary, marginBottom: 12 },
  orderRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  orderLogo: { width: 36, height: 36, borderRadius: 18, backgroundColor: Colors.primary, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  orderLogoText: { color: Colors.white, fontWeight: '700' },
  orderInfo: { flex: 1 },
  orderName: { fontSize: 14, fontWeight: '600', color: Colors.textPrimary },
  orderType: { fontSize: 12, color: Colors.textSecondary },
  orderAmtCol: { alignItems: 'flex-end' },
  orderAmt: { fontSize: 14, fontWeight: '700', color: Colors.green },
  orderStatus: { fontSize: 12, color: Colors.textTertiary },
  allOrdersBtn: { height: 40, marginTop: 4 },
  holdingsCard: { backgroundColor: Colors.background, borderRadius: 10, padding: 14, marginBottom: 16 },
  holdingsHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  holdingsLabel: { fontSize: 13, fontWeight: '700', color: Colors.textPrimary },
  holdingsActions: { flexDirection: 'row' },
  currentValue: { fontSize: 22, fontWeight: '700', color: Colors.textPrimary, marginBottom: 12 },
  statsGrid: {},
  statRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 4 },
  statLabel: { fontSize: 13, color: Colors.textSecondary },
  statValue: { fontSize: 13, fontWeight: '600' },
  positive: { color: Colors.green },
  negative: { color: Colors.red },
  holdingsList: {},
  holdingRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: Colors.divider },
  holdingInfo: { flex: 1 },
  holdingName: { fontSize: 14, fontWeight: '600', color: Colors.textPrimary },
  holdingType: { fontSize: 12, color: Colors.textSecondary },
  holdingAmts: { alignItems: 'flex-end' },
  holdingCurrent: { fontSize: 14, fontWeight: '700', color: Colors.green },
  holdingInvested: { fontSize: 12, color: Colors.textSecondary },
  sipBtn: { marginTop: 16 },
});
