import { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, TextInput } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../../../constants/Colors';
import { getAllFundsApi } from '../../../src/api/funds';
import ScreenHeader from '../../../src/components/common/ScreenHeader';
import FundListItem from '../../../src/components/common/FundListItem';
import LoadingView from '../../../src/components/common/LoadingView';

const FILTERS = ['Index Only', 'Flexi Cap', 'Sectoral'];

export default function AllFundsScreen() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [funds, setFunds] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [activeFilter, setActiveFilter] = useState('');

  useEffect(() => {
    getAllFundsApi({ pageIndex: 1 })
      .then((res) => setFunds(res.data?.data || DEMO_FUNDS))
      .catch(() => setFunds(DEMO_FUNDS))
      .finally(() => setLoading(false));
  }, []);

  const filtered = funds.filter((f) =>
    f.schemeName?.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) return <LoadingView />;

  return (
    <SafeAreaView style={styles.safe}>
      <ScreenHeader title="All Mutual Funds" />

      <View style={styles.filterBar}>
        <TouchableOpacity style={styles.filterIcon}>
          <Ionicons name="options-outline" size={20} color={Colors.textPrimary} />
        </TouchableOpacity>
        <TouchableOpacity style={styles.sortBtn}>
          <Ionicons name="menu-outline" size={16} color={Colors.textPrimary} />
          <Text style={styles.sortText}> Sort by </Text>
          <Ionicons name="chevron-down" size={14} color={Colors.textPrimary} />
        </TouchableOpacity>
        {FILTERS.map((f) => (
          <TouchableOpacity
            key={f}
            style={[styles.chip, activeFilter === f && styles.chipActive]}
            onPress={() => setActiveFilter(activeFilter === f ? '' : f)}
          >
            <Text style={[styles.chipText, activeFilter === f && styles.chipTextActive]}>{f}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.listHeader}>
        <Text style={styles.countText}>{filtered.length} funds</Text>
        <Text style={styles.returnLabel}>3Y Returns</Text>
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.schemeCode}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <FundListItem
            name={item.schemeName}
            category={`${item.category} - ${item.rating || 4} ★`}
            returns={item.returns3Y}
            returnPeriod="3Y"
            logoUrl={item.logoUrl}
            onPress={() => router.push(`/(main)/home/fund/${item.schemeCode}`)}
          />
        )}
        ItemSeparatorComponent={() => null}
        showsVerticalScrollIndicator={false}
      />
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
  filterBar: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 10, gap: 8, borderBottomWidth: 1, borderBottomColor: Colors.divider },
  filterIcon: { padding: 6, borderRadius: 6, borderWidth: 1, borderColor: Colors.border },
  sortBtn: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 20, borderWidth: 1, borderColor: Colors.border },
  sortText: { fontSize: 12, color: Colors.textPrimary },
  chip: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 20, borderWidth: 1, borderColor: Colors.border },
  chipActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  chipText: { fontSize: 12, color: Colors.textPrimary },
  chipTextActive: { color: Colors.white, fontWeight: '600' },
  listHeader: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 8 },
  countText: { fontSize: 13, color: Colors.textSecondary },
  returnLabel: { fontSize: 12, color: Colors.textTertiary },
  list: { paddingHorizontal: 16, paddingBottom: 20 },
});
