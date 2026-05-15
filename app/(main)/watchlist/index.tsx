import { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../../../constants/Colors';
import { getWatchlistApi, removeFromWatchlistApi } from '../../../src/api/funds';
import { useAuthStore } from '../../../src/store/authStore';
import LoadingView from '../../../src/components/common/LoadingView';
import FundListItem from '../../../src/components/common/FundListItem';
import { useAppColors } from '../../../src/theme/appTheme';

export default function WatchlistScreen() {
  const router = useRouter();
  const { user } = useAuthStore();
  const colors = useAppColors();
  const [loading, setLoading] = useState(true);
  const [editMode, setEditMode] = useState(false);
  const [funds, setFunds] = useState<any[]>([]);

  useEffect(() => {
    getWatchlistApi()
      .then((res) => setFunds(res.data?.data || DEMO_FUNDS))
      .catch(() => setFunds(DEMO_FUNDS))
      .finally(() => setLoading(false));
  }, []);

  const handleRemove = async (schemeCode: string) => {
    try {
      await removeFromWatchlistApi(schemeCode);
      setFunds((f) => f.filter((x) => x.schemeCode !== schemeCode));
    } catch {}
  };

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

      <View style={styles.container}>
        <Text style={[styles.title, { color: colors.textPrimary }]}>My Watch List</Text>

        <View style={styles.listHeader}>
          <Text style={[styles.countText, { color: colors.textSecondary }]}>{funds.length} funds</Text>
          <Text style={[styles.returnHeader, { color: colors.textTertiary }]}>
            {editMode ? 'Remove Fund' : '3Y Returns'}
          </Text>
        </View>

        <ScrollView showsVerticalScrollIndicator={false}>
          {funds.map((fund) => (
            <FundListItem
              key={fund.schemeCode}
              name={fund.schemeName}
              category={`${fund.category} - ${fund.rating} ★`}
              returns={fund.returns3Y}
              returnPeriod="3Y"
              logoUrl={fund.logoUrl}
              onPress={() => router.push(`/(main)/home/fund/${fund.schemeCode}`)}
              showRemove={editMode}
              onRemove={() => handleRemove(fund.schemeCode)}
            />
          ))}
          <View style={{ height: 20 }} />
        </ScrollView>

        <View style={[styles.footer, { borderTopColor: colors.divider }]}>
          <TouchableOpacity onPress={() => router.push('/(main)/home/all-funds')}>
            <Text style={[styles.addFunds, { color: colors.green }]}>Add Funds</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => setEditMode(!editMode)}>
            <Text style={[styles.editWatchlist, { color: colors.textPrimary }]}>{editMode ? 'Done' : 'Edit watchlist'}</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

const DEMO_FUNDS = [
  { schemeCode: '1', schemeName: 'SBI Gold Direct Plan-Growth', category: 'Commodities Gold', rating: 4, returns3Y: 34.18 },
  { schemeCode: '2', schemeName: 'Bandhan Small Cap Fund', category: 'Equity Small Cap', rating: 5, returns3Y: 32.83 },
  { schemeCode: '3', schemeName: 'Parag Parikh Flexi Cap Fund', category: 'Equity Flexi Cap', rating: 5, returns3Y: 18.7 },
  { schemeCode: '4', schemeName: 'HDFC Mid Cap Fund', category: 'Equity Mid Cap', rating: 5, returns3Y: 25.64 },
  { schemeCode: '5', schemeName: 'Motilal Oswal Midcap Fund', category: 'Equity Mid Cap', rating: 3, returns3Y: 23.63 },
  { schemeCode: '6', schemeName: 'HDFC Silver ETF FoF Direct-Growth', category: 'Commodities Silver', rating: 4, returns3Y: 45.3 },
  { schemeCode: '7', schemeName: 'Nippon India Small Cap Fund', category: 'Equity Small Cap', rating: 4, returns3Y: 22.66 },
];

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.white },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 10, backgroundColor: Colors.white },
  logo: { width: 100, height: 36, flex: 1 },
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  avatar: { width: 32, height: 32, borderRadius: 16, backgroundColor: Colors.border, alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontSize: 11, fontWeight: '700', color: Colors.primary },
  container: { flex: 1, paddingHorizontal: 16 },
  title: { fontSize: 18, fontWeight: '700', color: Colors.textPrimary, marginBottom: 12 },
  listHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  countText: { fontSize: 13, color: Colors.textSecondary },
  returnHeader: { fontSize: 12, color: Colors.textTertiary },
  footer: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 16, borderTopWidth: 1, borderTopColor: Colors.divider },
  addFunds: { fontSize: 14, color: Colors.green, fontWeight: '600' },
  editWatchlist: { fontSize: 14, color: Colors.primary, fontWeight: '600' },
});
