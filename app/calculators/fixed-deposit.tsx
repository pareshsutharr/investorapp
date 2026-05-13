import { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import ScreenHeader from '../../src/components/common/ScreenHeader';
import ResultRow from '../../src/components/calculators/ResultRow';
import { Colors } from '../../constants/Colors';
import Slider from '@react-native-community/slider';

const FD_TYPES = ['Yearly Payout', 'Monthly Payout', 'Quarterly Payout', 'On Maturity'];

export default function FDCalculatorScreen() {
  const [investment, setInvestment] = useState(500000);
  const [rate, setRate] = useState(7.1);
  const [years, setYears] = useState(5);
  const [fdType, setFdType] = useState('Yearly Payout');

  const interest = investment * (rate / 100) * years;
  const maturity = investment + interest;
  const monthlyReturn = interest / (years * 12);

  return (
    <SafeAreaView style={styles.safe}>
      <ScreenHeader title="Fixed Deposit Calculators" />
      <ScrollView contentContainerStyle={styles.container}>
        {[
          { label: 'Total Investment', val: investment, min: 1000, max: 10000000, step: 1000, prefix: '₹', set: setInvestment },
          { label: 'Expected Return Rate (Per Annum)', val: rate, min: 1, max: 15, step: 0.1, suffix: '%', set: setRate },
          { label: 'Time Period', val: years, min: 1, max: 10, step: 0.5, suffix: 'Yr', set: setYears },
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

        <Text style={styles.fieldLabel}>Type of Fixed Deposit</Text>
        <TouchableOpacity style={styles.dropdown}>
          <Text style={styles.dropdownText}>{fdType}</Text>
          <Text style={styles.dropdownArrow}>⌄</Text>
        </TouchableOpacity>

        <View style={styles.results}>
          <ResultRow label="Invested Amount" value={`₹ ${investment.toLocaleString('en-IN')}`} />
          <ResultRow label="Est. Returns (Per Month)" value={`₹ ${Math.round(monthlyReturn).toLocaleString('en-IN')}`} />
          <ResultRow label="Total Interest Amount" value={`₹ ${Math.round(interest).toLocaleString('en-IN')}`} />
          <ResultRow label="Maturity Amount" value={`₹ ${Math.round(maturity).toLocaleString('en-IN')}`} bold />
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
  sliderValue: { fontSize: 14, fontWeight: '700', color: Colors.textPrimary, backgroundColor: Colors.background, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 6 },
  fieldLabel: { fontSize: 13, color: Colors.textSecondary, marginBottom: 6 },
  dropdown: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderWidth: 1, borderColor: Colors.border, borderRadius: 8, paddingHorizontal: 14, height: 48, marginBottom: 20 },
  dropdownText: { fontSize: 14, color: Colors.textPrimary },
  dropdownArrow: { fontSize: 18, color: Colors.textSecondary },
  results: { backgroundColor: Colors.background, borderRadius: 10, padding: 16, marginBottom: 16 },
  disclaimer: { fontSize: 11, color: Colors.textTertiary, lineHeight: 16, textAlign: 'center' },
});
