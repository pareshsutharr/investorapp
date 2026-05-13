import React from 'react';
import { View, Text, TextInput, StyleSheet } from 'react-native';
import Slider from '@react-native-community/slider';
import { Colors } from '../../../constants/Colors';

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
  return (
    <View style={styles.container}>
      <View style={styles.row}>
        <Text style={styles.label}>{label}</Text>
        <View style={styles.valueBox}>
          <Text style={styles.prefix}>{prefix}</Text>
          <TextInput
            style={styles.valueInput}
            value={String(value)}
            keyboardType="numeric"
            onChangeText={(t) => {
              const n = parseFloat(t);
              if (!isNaN(n) && n >= min && n <= max) onChange(n);
            }}
          />
          <Text style={styles.suffix}>{suffix}</Text>
        </View>
      </View>
      <Slider
        style={styles.slider}
        minimumValue={min}
        maximumValue={max}
        step={step}
        value={value}
        onValueChange={onChange}
        minimumTrackTintColor={Colors.green}
        maximumTrackTintColor={Colors.border}
        thumbTintColor={Colors.green}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginBottom: 20 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  label: { fontSize: 14, color: Colors.textPrimary, fontWeight: '500', flex: 1 },
  valueBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 6,
    paddingHorizontal: 8,
    height: 36,
    minWidth: 90,
  },
  prefix: { fontSize: 14, color: Colors.textSecondary, marginRight: 2 },
  valueInput: { fontSize: 14, fontWeight: '600', color: Colors.textPrimary, minWidth: 50, textAlign: 'right' },
  suffix: { fontSize: 13, color: Colors.textSecondary, marginLeft: 2 },
  slider: { width: '100%', height: 36 },
});
