import React from 'react';
import { View, Text, TextInput, StyleSheet } from 'react-native';
import Slider from '@react-native-community/slider';
import { useAppColors, useIsDarkMode } from '../../theme/appTheme';

interface CalculatorSliderProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  suffix?: string;
  prefix?: string;
  onChange: (val: number) => void;
}

export default function CalculatorSlider({
  label,
  value,
  min,
  max,
  step = 1,
  suffix = '',
  prefix = '',
  onChange,
}: CalculatorSliderProps) {
  const colors = useAppColors();
  const isDarkMode = useIsDarkMode();

  return (
    <View style={styles.container}>
      <View style={styles.row}>
        <Text style={[styles.label, { color: colors.textPrimary }]}>{label}</Text>
        <View style={[styles.valueBox, { backgroundColor: colors.white, borderColor: colors.border }]}>
          <Text style={[styles.prefix, { color: colors.textSecondary }]}>{prefix}</Text>
          <TextInput
            style={[styles.valueInput, { color: colors.textPrimary }]}
            value={String(value)}
            keyboardType="numeric"
            keyboardAppearance={isDarkMode ? 'dark' : 'light'}
            onChangeText={(t) => {
              const n = parseFloat(t);
              if (!isNaN(n) && n >= min && n <= max) onChange(n);
            }}
          />
          <Text style={[styles.suffix, { color: colors.textSecondary }]}>{suffix}</Text>
        </View>
      </View>
      <Slider
        style={styles.slider}
        minimumValue={min}
        maximumValue={max}
        step={step}
        value={value}
        onValueChange={onChange}
        minimumTrackTintColor={colors.green}
        maximumTrackTintColor={colors.border}
        thumbTintColor={colors.green}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginBottom: 20 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  label: { fontSize: 14, fontWeight: '500', flex: 1 },
  valueBox: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 6,
    paddingHorizontal: 8,
    height: 36,
    minWidth: 90,
  },
  prefix: { fontSize: 14, marginRight: 2 },
  valueInput: { fontSize: 14, fontWeight: '600', minWidth: 50, textAlign: 'right' },
  suffix: { fontSize: 13, marginLeft: 2 },
  slider: { width: '100%', height: 36 },
});
