import { useState } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import ScreenHeader from '../../src/components/common/ScreenHeader';
import ResultRow from '../../src/components/calculators/ResultRow';
import { Colors } from '../../constants/Colors';
import Slider from '@react-native-community/slider';

export default function STPCalculatorScreen() {
  const [investment, setInvestment] = useState(500000);
  const [liquidRate, setLiquidRate] = useState(8);
  const [equityRate, setEquityRate] = useState(11);
  const [months, setMonths] = useState(5);

  const stpPerMonth = investment / months;
  const liquidReturns = investment * (liquidRate / 100) * (months / 12);
  const equityReturns = stpPerMonth * months * (equityRate / 100) * (months / 24);
  const futureValue = investment + liquidReturns + equityReturns;

  return (
    <SafeAreaView style={styles.safe}>
      <ScreenHeader title="STP Calculators" />
      <ScrollView contentContainerStyle={styles.container}>
        {[
          { label: 'Total Investment', val: investment, min: 10000, max: 10000000, step: 10000, prefix: '₹', set: setInvestment },
          { label: 'Expected Growth in Liquid Fund (Per Annum)', val: liquidRate, min: 1, max: 15, step: 0.5, suffix: '%', set: setLiquidRate },
          { label: 'Expected Growth in Equity Fund (Per Annum)', val: equityRate, min: 1, max: 30, step: 0.5, suffix: '%', set: setEquityRate },
          { label: 'Time Period (months)', val: months, min: 1, max: 60, step: 1, set: setMonths },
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
          <ResultRow label="Total Investment" value={`₹ ${investment.toLocaleString('en-IN')}`} />
          <ResultRow label="STP Per Month" value={`₹ ${Math.round(stpPerMonth).toLocaleString('en-IN')}`} />
          <ResultRow label="Returns from Liquid Fund" value={`₹ ${Math.round(liquidReturns).toLocaleString('en-IN')}`} />
          <ResultRow label="Returns from Equity Fund" value={`₹ ${Math.round(equityReturns).toLocaleString('en-IN')}`} />
          <ResultRow label="Future Value" value={`₹ ${Math.round(futureValue).toLocaleString('en-IN')}`} bold />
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
