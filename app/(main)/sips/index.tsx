import { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../../../constants/Colors';
import { getSIPListApi } from '../../../src/api/sips';
import { useAuthStore } from '../../../src/store/authStore';
import LoadingView from '../../../src/components/common/LoadingView';
import { useAppColors } from '../../../src/theme/appTheme';

export default function SIPsScreen() {
  const router = useRouter();
  const { user } = useAuthStore();
  const colors = useAppColors();
  const [loading, setLoading] = useState(true);
  const [sips, setSips] = useState<any[]>([]);

  useEffect(() => {
    getSIPListApi()
      .then((res) => setSips(res.data?.data || []))
      .catch(() => setSips(DEMO_SIPS))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingView />;

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: colors.white }]}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={22} color={colors.textPrimary} />
        </TouchableOpacity>
        <Image source={require('../../../assets/images/icon.png')} style={styles.logo} resizeMode="contain" />
        <View style={styles.headerRight}>
          <TouchableOpacity><Ionicons name="search-outline" size={22} color={colors.textPrimary} /></TouchableOpacity>
          <TouchableOpacity onPress={() => router.push('/profile')}>
            <View style={[styles.avatar, { backgroundColor: colors.inputBg }]}><Text style={[styles.avatarText, { color: colors.textPrimary }]}>{user?.initials || 'U'}</Text></View>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {sips.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>📬</Text>
            <Text style={[styles.emptyTitle, { color: colors.textPrimary }]}>No active SIPs</Text>
            <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>When you start a SIP, it will appear here.</Text>
            <TouchableOpacity onPress={() => router.push('/(main)/sips/cancelled')}>
              <Text style={[styles.viewCancelled, { color: colors.green }]}>View cancelled SIPs (3)</Text>
            </TouchableOpacity>

            <View style={styles.suggestions}>
              <Text style={[styles.suggestTitle, { color: colors.textPrimary }]}>SIPs under ₹ 500</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                {DEMO_SIPS.map((s, i) => (
                  <TouchableOpacity key={i} style={[styles.suggestCard, { backgroundColor: colors.white, borderColor: colors.border }]}
                    onPress={() => router.push(`/(main)/home/fund/${s.schemeCode}`)}>
                    <View style={[styles.suggestLogo, { backgroundColor: colors.primary }]}>
                      <Text style={styles.suggestLogoText}>{s.schemeName.charAt(0)}</Text>
                    </View>
                    <Text style={[styles.suggestName, { color: colors.textPrimary }]} numberOfLines={2}>{s.schemeName}</Text>
                    <Text style={[styles.suggestReturn, { color: colors.green }]}>+{s.returns3Y}%</Text>
                    <Text style={[styles.suggestPeriod, { color: colors.textTertiary }]}>{s.category}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
          </View>
        ) : (
          <View style={styles.activeSIPs}>
            <View style={[styles.sipHeader, { backgroundColor: colors.white }]}>
              <View>
                <Text style={[styles.sipHeaderLabel, { color: colors.textSecondary }]}>MONTHLY SIP AMOUNT</Text>
                <Text style={[styles.sipTotal, { color: colors.textPrimary }]}>₹ {sips.reduce((s, x) => s + (x.amount || 0), 0).toLocaleString('en-IN')}</Text>
              </View>
            </View>

            <TouchableOpacity style={[styles.upgradeRow, { backgroundColor: colors.white, borderColor: colors.border }]}>
              <Ionicons name="arrow-up-circle-outline" size={18} color={colors.green} />
              <Text style={[styles.upgradeText, { color: colors.textPrimary }]}>  Upgrade all your SIPs</Text>
              <Ionicons name="chevron-forward" size={16} color={colors.textTertiary} style={{ marginLeft: 'auto' }} />
            </TouchableOpacity>

            <View style={styles.activeHeader}>
              <Text style={[styles.activeTitle, { color: colors.textPrimary }]}>Active SIPs ({sips.length})</Text>
              <TouchableOpacity><Text style={[styles.sortText, { color: colors.textSecondary }]}>Sort by: Due Date</Text></TouchableOpacity>
            </View>

            {sips.map((s, i) => (
              <TouchableOpacity key={i} style={[styles.sipRow, { backgroundColor: colors.white }]} onPress={() => router.push(`/(main)/sips/${s.sipId || i}`)}>
                <View style={[styles.sipLogo, { backgroundColor: colors.primary }]}>
                  <Text style={styles.sipLogoText}>{s.schemeName?.charAt(0) || 'F'}</Text>
                </View>
                <View style={styles.sipInfo}>
                  <Text style={[styles.sipName, { color: colors.textPrimary }]}>{s.schemeName}</Text>
                  <Text style={[styles.sipAmount, { color: colors.textSecondary }]}>₹{s.amount?.toLocaleString('en-IN')}</Text>
                </View>
                <View style={[styles.sipDue, { borderColor: colors.border }]}>
                  <Text style={[styles.sipDueDay, { color: colors.textPrimary }]}>{s.sipDay || 10}</Text>
                  <Text style={[styles.sipDueMonth, { color: colors.textSecondary }]}>{s.dueMonth || 'May'}</Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        )}
        <View style={{ height: 20 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const DEMO_SIPS = [
  { schemeCode: '1', sipId: '1', schemeName: 'SBI Gold Direct Plan-Growth', category: 'Equity Small Cap - 5 ★', amount: 2500, sipDay: 10, dueMonth: 'May', returns3Y: 25.64 },
  { schemeCode: '2', sipId: '2', schemeName: 'Parag Parikh Flexi Cap Fund', category: 'Equity Flexi Cap - 5 ★', amount: 2500, sipDay: 10, dueMonth: 'May', returns3Y: 18.51 },
];

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 10, backgroundColor: Colors.white },
  logo: { width: 100, height: 36, flex: 1 },
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  avatar: { width: 32, height: 32, borderRadius: 16, backgroundColor: Colors.border, alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontSize: 11, fontWeight: '700', color: Colors.primary },
  emptyState: { padding: 24, alignItems: 'center' },
  emptyIcon: { fontSize: 64, marginBottom: 16 },
  emptyTitle: { fontSize: 18, fontWeight: '700', color: Colors.textPrimary, marginBottom: 8 },
  emptySubtitle: { fontSize: 14, color: Colors.textSecondary, textAlign: 'center', marginBottom: 12 },
  viewCancelled: { fontSize: 14, color: Colors.green, textDecorationLine: 'underline', marginBottom: 24 },
  suggestions: { width: '100%' },
  suggestTitle: { fontSize: 16, fontWeight: '700', color: Colors.textPrimary, marginBottom: 12 },
  suggestCard: { width: 140, backgroundColor: Colors.white, borderRadius: 10, padding: 12, marginRight: 12, borderWidth: 1, borderColor: Colors.border },
  suggestLogo: { width: 36, height: 36, borderRadius: 18, backgroundColor: Colors.primary, alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
  suggestLogoText: { color: Colors.white, fontWeight: '700' },
  suggestName: { fontSize: 12, fontWeight: '600', color: Colors.textPrimary, marginBottom: 4, lineHeight: 16 },
  suggestReturn: { fontSize: 13, fontWeight: '700', color: Colors.green },
  suggestPeriod: { fontSize: 10, color: Colors.textTertiary },
  activeSIPs: { padding: 16 },
  sipHeader: { backgroundColor: Colors.white, borderRadius: 10, padding: 16, marginBottom: 12 },
  sipHeaderLabel: { fontSize: 11, fontWeight: '700', color: Colors.textSecondary, letterSpacing: 0.5 },
  sipTotal: { fontSize: 22, fontWeight: '700', color: Colors.textPrimary, marginTop: 4 },
  upgradeRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.white, padding: 14, borderRadius: 8, marginBottom: 16, borderWidth: 1, borderColor: Colors.border },
  upgradeText: { fontSize: 14, color: Colors.primary },
  activeHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  activeTitle: { fontSize: 16, fontWeight: '700', color: Colors.primary },
  sortText: { fontSize: 12, color: Colors.textSecondary },
  sipRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.white, padding: 14, borderRadius: 8, marginBottom: 10 },
  sipLogo: { width: 36, height: 36, borderRadius: 18, backgroundColor: Colors.primary, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  sipLogoText: { color: Colors.white, fontWeight: '700' },
  sipInfo: { flex: 1 },
  sipName: { fontSize: 14, fontWeight: '600', color: Colors.textPrimary },
  sipAmount: { fontSize: 13, color: Colors.textSecondary },
  sipDue: { width: 44, height: 44, borderRadius: 8, borderWidth: 1, borderColor: Colors.border, alignItems: 'center', justifyContent: 'center' },
  sipDueDay: { fontSize: 16, fontWeight: '700', color: Colors.textPrimary },
  sipDueMonth: { fontSize: 10, color: Colors.textSecondary },
});
