import { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  Image,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../../../constants/Colors';
import { getAllFundsApi } from '../../../src/api/funds';
import { useAuthStore } from '../../../src/store/authStore';
import { useAppColors } from '../../../src/theme/appTheme';

interface Fund {
  schemeCode: string;
  schemeName: string;
  category: string;
  returns3Y?: number;
  logoUrl?: string;
}

export default function HomeScreen() {
  const router = useRouter();
  const { user } = useAuthStore();
  const colors = useAppColors();
  const [popularFunds, setPopularFunds] = useState<Fund[]>([]);

  useEffect(() => {
    getAllFundsApi({ pageIndex: 1 })
      .then((res) => setPopularFunds(res.data?.data?.slice(0, 4) || []))
      .catch(() => {});
  }, []);

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { backgroundColor: colors.white }]}>
        <Image source={require('../../../assets/images/icon.png')} style={styles.logo} resizeMode="contain" />
        <View style={styles.headerRight}>
          <TouchableOpacity style={styles.iconBtn} onPress={() => router.push('/(main)/home/all-funds')}>
            <Ionicons name="search-outline" size={22} color={colors.textPrimary} />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => router.push('/profile')} style={styles.avatarBtn}>
            <View style={[styles.avatar, { backgroundColor: colors.inputBg }]}>
              <Text style={[styles.avatarText, { color: colors.textPrimary }]}>{user?.initials || 'U'}</Text>
            </View>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Power SIP Banner */}
        <View style={[styles.banner, { backgroundColor: colors.primary }]}>
          <View style={styles.bannerContent}>
            <Text style={styles.bannerSub}>What if your SIP had more powers?</Text>
            <Text style={styles.bannerTitle}>PRESENTING{'\n'}POWER SIP</Text>
          </View>
        </View>

        {/* Popular Funds */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Popular Funds</Text>
            <TouchableOpacity onPress={() => router.push('/(main)/home/all-funds')}>
              <Text style={[styles.viewAll, { color: colors.green }]}>View all &gt;</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.fundGrid}>
            {(popularFunds.length > 0 ? popularFunds : DEMO_FUNDS).map((fund) => (
              <TouchableOpacity
                key={fund.schemeCode}
                style={[styles.fundCard, { backgroundColor: colors.white, borderColor: colors.border }]}
                onPress={() => router.push(`/(main)/home/fund/${fund.schemeCode}`)}
              >
                <View style={[styles.fundLogo, { backgroundColor: colors.primary }]}>
                  <Text style={styles.fundLogoText}>{fund.schemeName?.charAt(0) || 'F'}</Text>
                </View>
                <Text style={[styles.fundName, { color: colors.textPrimary }]} numberOfLines={2}>{fund.schemeName}</Text>
                <Text style={[styles.fundReturn, { color: (fund.returns3Y || 0) >= 0 ? colors.green : colors.red }]}>
                  {(fund.returns3Y || 0) >= 0 ? '+' : ''}{(fund.returns3Y || 0).toFixed(2)}%
                </Text>
                <Text style={[styles.returnPeriod, { color: colors.textTertiary }]}>3Y</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Collections */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Collections</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {COLLECTIONS.map((c) => (
              <TouchableOpacity key={c.name} style={[styles.collectionChip, { backgroundColor: colors.white, borderColor: colors.border }]}>
                <Text style={styles.collectionEmoji}>{c.emoji}</Text>
                <Text style={[styles.collectionName, { color: colors.textPrimary }]}>{c.name}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        <View style={{ height: 20 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const DEMO_FUNDS: Fund[] = [
  { schemeCode: '1', schemeName: 'SBI Gold Direct Plan Growth', category: 'Commodities Gold', returns3Y: 34.18 },
  { schemeCode: '2', schemeName: 'Bandhan Small Cap Fund', category: 'Equity Small Cap', returns3Y: 32.83 },
  { schemeCode: '3', schemeName: 'HDFC Mid Cap Fund', category: 'Equity Mid Cap', returns3Y: 25.64 },
  { schemeCode: '4', schemeName: 'Parag Parikh Flexi Cap Fund', category: 'Equity Flexi Cap', returns3Y: 18.51 },
];

const COLLECTIONS = [
  { name: 'High Returns', emoji: '📈' },
  { name: 'Tax Saver', emoji: '💰' },
  { name: 'Low Risk', emoji: '🛡' },
  { name: 'Index Funds', emoji: '📊' },
];

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 10, backgroundColor: Colors.white },
  logo: { width: 120, height: 40, flex: 1 },
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  iconBtn: { padding: 4 },
  avatarBtn: {},
  avatar: { width: 36, height: 36, borderRadius: 18, backgroundColor: Colors.border, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontSize: 13, fontWeight: '700', color: Colors.primary },
  banner: { margin: 16, borderRadius: 12, backgroundColor: Colors.primary, padding: 20, minHeight: 120, justifyContent: 'center' },
  bannerContent: {},
  bannerSub: { fontSize: 12, color: 'rgba(255,255,255,0.8)', marginBottom: 8 },
  bannerTitle: { fontSize: 20, fontWeight: '900', color: Colors.white, lineHeight: 26 },
  section: { marginHorizontal: 16, marginBottom: 20 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: Colors.textPrimary },
  viewAll: { fontSize: 13, color: Colors.primary },
  fundGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  fundCard: { width: '47%', backgroundColor: Colors.white, borderRadius: 10, padding: 14, borderWidth: 1, borderColor: Colors.border },
  fundLogo: { width: 42, height: 42, borderRadius: 21, backgroundColor: Colors.primary, alignItems: 'center', justifyContent: 'center', marginBottom: 10 },
  fundLogoText: { color: Colors.white, fontWeight: '700', fontSize: 18 },
  fundName: { fontSize: 13, fontWeight: '600', color: Colors.textPrimary, marginBottom: 8, lineHeight: 18 },
  fundReturn: { fontSize: 15, fontWeight: '700' },
  returnPeriod: { fontSize: 11, color: Colors.textTertiary },
  positive: { color: Colors.green },
  negative: { color: Colors.red },
  collectionChip: { backgroundColor: Colors.white, borderRadius: 12, padding: 14, alignItems: 'center', marginRight: 12, width: 90, borderWidth: 1, borderColor: Colors.border },
  collectionEmoji: { fontSize: 24, marginBottom: 6 },
  collectionName: { fontSize: 11, fontWeight: '600', color: Colors.textPrimary, textAlign: 'center' },
});
