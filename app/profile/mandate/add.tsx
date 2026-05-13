import { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import ScreenHeader from '../../../src/components/common/ScreenHeader';
import Input from '../../../src/components/common/Input';
import Button from '../../../src/components/common/Button';
import { Colors } from '../../../constants/Colors';
import { addMandateApi } from '../../../src/api/profile';

export default function AddMandateScreen() {
  const router = useRouter();
  const [form, setForm] = useState({ mandateType: 'NACH-EMandate', bank: 'HDFC Bank', amount: '', startDate: '', channelType: '', untilCancelled: true });
  const [loading, setLoading] = useState(false);
  const set = (k: string, v: any) => setForm((f) => ({ ...f, [k]: v }));

  const handlePlaceOrder = async () => {
    if (!form.amount) {
      Alert.alert('Error', 'Please enter amount');
      return;
    }
    setLoading(true);
    try {
      await addMandateApi({ ...form, amount: parseFloat(form.amount) });
      Alert.alert('Success', 'Mandate added successfully', [{ text: 'OK', onPress: () => router.back() }]);
    } catch (err: any) {
      Alert.alert('Error', err?.response?.data?.message || 'Failed to add mandate');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScreenHeader title="Add Mandate" />
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.topRow}>
          <Text style={styles.topLabel}>UCC: <Text style={styles.topValue}>NEW40</Text></Text>
          <Text style={styles.topLabel}>ARN: <Text style={styles.topValue}>ARN-329501</Text></Text>
        </View>

        <Input label="Mandate Type" value={form.mandateType} onChangeText={(v) => set('mandateType', v)} rightIcon="chevron-down-outline" />
        <Input label="Bank" value={form.bank} onChangeText={(v) => set('bank', v)} rightIcon="chevron-down-outline" />
        <Input label="Amount" placeholder="100000" value={form.amount} onChangeText={(v) => set('amount', v)} keyboardType="numeric" />
        <Input label="Start Date" placeholder="04/05/2026" value={form.startDate} onChangeText={(v) => set('startDate', v)} rightIcon="calendar-outline" />

        <TouchableOpacity style={styles.checkRow} onPress={() => set('untilCancelled', !form.untilCancelled)}>
          <View style={[styles.checkbox, form.untilCancelled && styles.checkboxActive]}>
            {form.untilCancelled && <Text style={styles.checkmark}>✓</Text>}
          </View>
          <Text style={styles.checkLabel}>Until Cancelled</Text>
        </TouchableOpacity>

        <Input label="Channel Type" placeholder="Select channel type" value={form.channelType} onChangeText={(v) => set('channelType', v)} rightIcon="chevron-down-outline" />

        <View style={{ flex: 1 }} />
        <Button title="PLACE ORDER" onPress={handlePlaceOrder} loading={loading} style={styles.placeBtn} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.white },
  container: { padding: 24 },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 },
  topLabel: { fontSize: 13, color: Colors.textSecondary },
  topValue: { fontWeight: '700', color: Colors.textPrimary },
  checkRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 16 },
  checkbox: { width: 22, height: 22, borderRadius: 4, borderWidth: 1.5, borderColor: Colors.border, marginRight: 10, alignItems: 'center', justifyContent: 'center' },
  checkboxActive: { backgroundColor: Colors.green, borderColor: Colors.green },
  checkmark: { color: Colors.white, fontSize: 14, fontWeight: '700' },
  checkLabel: { fontSize: 14, color: Colors.textPrimary },
  placeBtn: { marginTop: 24 },
});
