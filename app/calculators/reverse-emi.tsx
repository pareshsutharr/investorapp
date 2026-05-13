import { useState } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import ScreenHeader from '../../src/components/common/ScreenHeader';
import ResultRow from '../../src/components/calculators/ResultRow';
import { Colors } from '../../constants/Colors';
import Slider from '@react-native-community/slider';

export default function ReverseEMICalculatorScreen() {
  const [loanAmount, setLoanAmount] = useState(500000);
  const [rate, setRate] = useState(6);
  const [tenure, setTenure] = useState(5);
  const [timePeriod, setTimePeriod] = useState(5);

  const r = rate / 100 / 12;
  const n = tenure * 12;
  const emi = loanAmount * r * Math.pow(1 + r, n) / (Math.pow(1 + r, n) - 1);
  const totalPayment = emi * n;
  const totalInterest = totalPayment - loanAmount;

  return (
    <SafeAreaView style={styles.safe}>
      <ScreenHeader title="Reverse EMI Calculators" />
      <ScrollView contentContainerStyle={styles.container}>
        {[
          { label: 'Loan Amount', val: loanAmount, min: 10000, max: 10000000, step: 10000, prefix: '₹', set: setLoanAmount },
          { label: 'Rate of Interest (Per Month)', val: rate, min: 1, max: 30, step: 0.5, suffix: '%', set: setRate },
          { label: 'Loan Tenture', val: tenure, min: 1, max: 30, step: 0.5, suffix: 'Yr', set: setTenure },
          { label: 'Time Period (months)', val: timePeriod, min: 1, max: 60, step: 1, set: setTimePeriod },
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
          <ResultRow label="Monthly EMI" value={`₹ ${Math.round(emi).toLocaleString('en-IN')}`} bold />
          <ResultRow label="Principal Amount" value={`₹ ${loanAmount.toLocaleString('en-IN')}`} />
          <ResultRow label="Total Interest" value={`₹ ${Math.round(totalInterest).toLocaleString('en-IN')}`} />
          <ResultRow label="Total Value" value={`₹ ${Math.round(totalPayment).toLocaleString('en-IN')}`} bold />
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
