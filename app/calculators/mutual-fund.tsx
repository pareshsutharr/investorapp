import { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import ScreenHeader from '../../src/components/common/ScreenHeader';
import ResultRow from '../../src/components/calculators/ResultRow';
import { Colors } from '../../constants/Colors';
import Slider from '@react-native-community/slider';

export default function MutualFundCalculatorScreen() {
  const [mode, setMode] = useState<'SIP' | 'Lumpsum'>('SIP');
  const [investment, setInvestment] = useState(1000);
  const [rate, setRate] = useState(12);
  const [years, setYears] = useState(1.5);

  const months = years * 12;
  const r = rate / 100 / 12;
  const invested = mode === 'SIP' ? investment * months : investment;
  const totalValue = mode === 'SIP'
    ? investment * ((Math.pow(1 + r, months) - 1) / r) * (1 + r)
    : investment * Math.pow(1 + rate / 100, years);
  const estReturns = totalValue - invested;

  return (
    <SafeAreaView style={styles.safe}>
      <ScreenHeader title="Mutual Fund Calculator" />
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.tabs}>
          {(['SIP', 'Lumpsum'] as const).map((t) => (
            <TouchableOpacity key={t} style={[styles.tab, mode === t && styles.tabActive]} onPress={() => setMode(t)}>
              <Text style={[styles.tabText, mode === t && styles.tabTextActive]}>{t}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {[
          { label: mode === 'SIP' ? 'Monthly Investment' : 'Lumpsum Amount', val: investment, min: 500, max: 100000, step: 500, prefix: '₹', set: setInvestment },
          { label: 'Expected Return Rate (Per Annum)', val: rate, min: 1, max: 30, step: 0.5, suffix: '%', set: setRate },
          { label: 'Time Period', val: years, min: 0.5, max: 30, step: 0.5, suffix: 'Yr', set: setYears },
        ].map((s) => (
          <View key={s.label} style={styles.sliderBlock}>
            <View style={styles.sliderRow}>
              <Text style={styles.sliderLabel}>{s.label}</Text>
              <Text style={styles.sliderValue}>{s.prefix || ''}{s.val}{s.suffix || ''}</Text>
            </View>
            <Slider minimumValue={s.min} maximumValue={s.max} step={s.step} value={s.val}
              onValueChange={s.set} minimumTrackTintColor={Colors.green}
              maximumTrackTintColor={Colors.border} thumbTintColor={Colors.green} />
          </View>
        ))}

        <View style={styles.results}>
          <ResultRow label="Invested Amount" value={`₹ ${Math.round(invested).toLocaleString('en-IN')}`} />
          <ResultRow label="Est. Returns" value={`₹ ${Math.round(estReturns).toLocaleString('en-IN')}`} />
          <ResultRow label="Total Value" value={`₹ ${Math.round(totalValue).toLocaleString('en-IN')}`} bold />
        </View>

        <Text style={styles.disclaimer}>Disclaimer: While this tool offers useful insights, it does not provide any warranties, weather expressed or implied.</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.white },
  container: { padding: 20 },
  tabs: { flexDirection: 'row', backgroundColor: Colors.primary, borderRadius: 8, marginBottom: 24, overflow: 'hidden' },
  tab: { flex: 1, paddingVertical: 12, alignItems: 'center' },
  tabActive: { backgroundColor: Colors.white },
  tabText: { fontSize: 14, fontWeight: '600', color: 'rgba(255,255,255,0.7)' },
  tabTextActive: { color: Colors.primary },
  sliderBlock: { marginBottom: 20 },
  sliderRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  sliderLabel: { fontSize: 14, color: Colors.textPrimary, flex: 1 },
  sliderValue: { fontSize: 14, fontWeight: '700', color: Colors.textPrimary, backgroundColor: Colors.background, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 6 },
  results: { backgroundColor: Colors.background, borderRadius: 10, padding: 16, marginBottom: 16 },
  disclaimer: { fontSize: 11, color: Colors.textTertiary, lineHeight: 16, textAlign: 'center' },
});
