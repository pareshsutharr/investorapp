import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import ScreenHeader from '../../src/components/common/ScreenHeader';
import { Colors } from '../../constants/Colors';

const CALCULATORS = [
  { label: 'Mutual Fund', sub: 'SIP, Lumpsum & Return', route: '/calculators/mutual-fund', emoji: '📊' },
  { label: 'Goal', sub: 'Plan your financial goals', route: '/calculators/goal', emoji: '🎯' },
  { label: 'Fixed Deposit', sub: 'Fixed Deposit returns', route: '/calculators/fixed-deposit', emoji: '🏦' },
  { label: 'SWP', sub: 'Systematic withdrawals', route: '/calculators/swp', emoji: '💸' },
  { label: 'STP', sub: 'Systematic transfers', route: '/calculators/stp', emoji: '🔄' },
  { label: 'Reverse EMI', sub: 'Loan EMI & Interest', route: '/calculators/reverse-emi', emoji: '🔢' },
];

export default function CalculatorsHubScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.safe}>
      <ScreenHeader title="Calculators" />
      <View style={styles.iconCircle}><Text style={styles.icon}>🧮</Text></View>
      <View style={styles.grid}>
        {CALCULATORS.map((c) => (
          <TouchableOpacity key={c.label} style={styles.card} onPress={() => router.push(c.route as any)}>
            <View style={styles.cardContent}>
              <View>
                <Text style={styles.cardLabel}>{c.label}</Text>
                <Text style={styles.cardSub}>{c.sub}</Text>
              </View>
              <Text style={styles.arrow}>→</Text>
            </View>
          </TouchableOpacity>
        ))}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.white },
  iconCircle: { width: 80, height: 80, borderRadius: 40, backgroundColor: Colors.background, alignSelf: 'center', alignItems: 'center', justifyContent: 'center', marginVertical: 20 },
  icon: { fontSize: 36 },
  grid: { paddingHorizontal: 16, flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  card: { width: '47%', borderWidth: 1, borderColor: Colors.border, borderRadius: 10, padding: 16 },
  cardContent: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cardLabel: { fontSize: 14, fontWeight: '700', color: Colors.textPrimary, marginBottom: 2 },
  cardSub: { fontSize: 11, color: Colors.textSecondary },
  arrow: { fontSize: 18, color: Colors.textTertiary },
});
