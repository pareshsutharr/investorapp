import { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import ScreenHeader from '../../../../src/components/common/ScreenHeader';
import Input from '../../../../src/components/common/Input';
import Button from '../../../../src/components/common/Button';
import { Colors } from '../../../../constants/Colors';
import { stepUpSIPApi } from '../../../../src/api/sips';

const FREQUENCIES = [
  { label: 'Every 6 Months', value: '6M' },
  { label: 'Every Year', value: '1Y' },
] as const;

export default function StepUpSIPScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [amount, setAmount] = useState('');
  const [frequency, setFrequency] = useState<'6M' | '1Y'>('1Y');
  const [loading, setLoading] = useState(false);

  const handleStepUp = async () => {
    if (!amount.trim() || Number(amount) <= 0) {
      Alert.alert('Error', 'Please enter a valid step-up amount');
      return;
    }
    setLoading(true);
    try {
      const res = await stepUpSIPApi({
        sipId: id,
        increaseAmount: Number(amount),
        frequency,
      });
      console.log('STEP UP RESPONSE:', JSON.stringify(res.data, null, 2));
      Alert.alert('Success', 'SIP step-up request placed successfully', [
        { text: 'OK', onPress: () => router.back() },
      ]);
    } catch (err: any) {
      console.error('STEP UP ERROR:', JSON.stringify(err?.response?.data, null, 2));
      Alert.alert('Error', err?.response?.data?.Error || err?.response?.data?.message || 'Step-up failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScreenHeader title="Step-Up SIP" />
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <View style={styles.infoCard}>
          <Text style={styles.infoText}>
            Step-up SIP automatically increases your SIP amount periodically, helping you invest more as your income grows.
          </Text>
        </View>

        <Input
          label="Increase Amount (₹) *"
          placeholder="e.g. 500"
          value={amount}
          onChangeText={setAmount}
          keyboardType="numeric"
        />

        <Text style={styles.freqLabel}>Step-Up Frequency *</Text>
        <View style={styles.freqRow}>
          {FREQUENCIES.map((f) => (
            <TouchableOpacity
              key={f.value}
              style={[styles.freqChip, frequency === f.value && styles.freqChipActive]}
              onPress={() => setFrequency(f.value)}
            >
              <Text style={[styles.freqChipText, frequency === f.value && styles.freqChipTextActive]}>{f.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <Button title="CONFIRM STEP-UP" onPress={handleStepUp} loading={loading} style={styles.submitBtn} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.white },
  container: { padding: 24 },
  infoCard: { backgroundColor: Colors.background, borderRadius: 8, padding: 14, marginBottom: 20 },
  infoText: { fontSize: 13, color: Colors.textSecondary, lineHeight: 20 },
  freqLabel: { fontSize: 13, color: Colors.textSecondary, fontWeight: '500', marginBottom: 10 },
  freqRow: { flexDirection: 'row', gap: 10, marginBottom: 24 },
  freqChip: { flex: 1, paddingVertical: 12, borderRadius: 8, borderWidth: 1, borderColor: Colors.border, alignItems: 'center' },
  freqChipActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  freqChipText: { fontSize: 14, fontWeight: '600', color: Colors.textPrimary },
  freqChipTextActive: { color: Colors.white },
  submitBtn: {},
});
