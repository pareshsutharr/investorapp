import { useState } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import ScreenHeader from '../../src/components/common/ScreenHeader';
import ResultRow from '../../src/components/calculators/ResultRow';
import { Colors } from '../../constants/Colors';
import Slider from '@react-native-community/slider';

export default function SWPCalculatorScreen() {
  const [investment, setInvestment] = useState(500000);
  const [withdrawal, setWithdrawal] = useState(10000);
  const [rate, setRate] = useState(8);
  const [years, setYears] = useState(5);

  const months = years * 12;
  const r = rate / 100 / 12;
  const totalWithdrawal = withdrawal * months;
  const finalValue = investment * Math.pow(1 + r, months) - withdrawal * ((Math.pow(1 + r, months) - 1) / r);

  return (
    <SafeAreaView style={styles.safe}>
      <ScreenHeader title="SWP Calculators" />
      <ScrollView contentContainerStyle={styles.container}>
        {[
          { label: 'Total Investment', val: investment, min: 10000, max: 10000000, step: 10000, prefix: '₹', set: setInvestment },
          { label: 'Withdrawal Per Month', val: withdrawal, min: 500, max: 100000, step: 500, prefix: '₹', set: setWithdrawal },
          { label: 'Expected Return Rate (Per Annum)', val: rate, min: 1, max: 30, step: 0.5, suffix: '%', set: setRate },
          { label: 'Time Period', val: years, min: 1, max: 30, step: 0.5, suffix: 'Yr', set: setYears },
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
          <ResultRow label="Invested Amount" value={`₹ ${investment.toLocaleString('en-IN')}`} />
          <ResultRow label="Total Withdrawal" value={`₹ ${Math.round(totalWithdrawal).toLocaleString('en-IN')}`} />
          <ResultRow label="Final Value" value={`₹ ${Math.max(0, Math.round(finalValue)).toLocaleString('en-IN')}`} bold />
        </View>

        <Text style={styles.disclaimer}>Disclaimer: While this tool offers useful insights, it does not provide any warranties, weather expressed or implied.</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.white },
  container: { padding: 20 },
  sliderBlock: { marginBottom: 20 },
  sliderRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  sliderLabel: { fontSize: 14, color: Colors.textPrimary, flex: 1 },
  sliderValue: { fontSize: 14, fontWeight: '700', backgroundColor: Colors.background, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 6, color: Colors.textPrimary },
  results: { backgroundColor: Colors.background, borderRadius: 10, padding: 16, marginBottom: 16 },
  disclaimer: { fontSize: 11, color: Colors.textTertiary, lineHeight: 16, textAlign: 'center' },
});
