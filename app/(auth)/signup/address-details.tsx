import { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Image, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import Input from '../../../src/components/common/Input';
import Button from '../../../src/components/common/Button';
import { Colors } from '../../../constants/Colors';
import { saveAddressDetailsApi } from '../../../src/api/auth';

const GENDERS = ['Male', 'Female', 'Other'];

export default function AddressDetailsScreen() {
  const router = useRouter();
  const [form, setForm] = useState({ gender: '', address1: '', address2: '', address3: '', city: '', pincode: '' });
  const [loading, setLoading] = useState(false);
  const set = (k: string, v: string) => setForm((f) => ({ ...f, [k]: v }));

  const handleContinue = async () => {
    if (!form.gender || !form.address1.trim() || !form.city.trim() || !form.pincode.trim()) {
      Alert.alert('Error', 'Please fill all required fields');
      return;
    }
    if (form.pincode.length !== 6) {
      Alert.alert('Error', 'Please enter a valid 6-digit pincode');
      return;
    }
    setLoading(true);
    try {
      const res = await saveAddressDetailsApi({
        gender: form.gender,
        address1: form.address1.trim(),
        address2: form.address2.trim(),
        address3: form.address3.trim(),
        city: form.city.trim(),
        pincode: form.pincode.trim(),
      });
      console.log('ADDRESS DETAILS RESPONSE:', JSON.stringify(res.data, null, 2));
      router.push('/(auth)/signup/bank-details');
    } catch (err: any) {
      console.error('ADDRESS DETAILS ERROR:', JSON.stringify(err?.response?.data, null, 2));
      Alert.alert('Error', err?.response?.data?.Error || err?.response?.data?.message || err?.response?.data?.Message || 'Failed to save address details');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <Image source={require('../../../assets/images/icon.png')} style={styles.logo} resizeMode="contain" />
        <Text style={styles.title}>Sign Up</Text>
        <Text style={styles.subtitle}>Enter your Address Details</Text>

        <Text style={styles.fieldLabel}>Gender *</Text>
        <View style={styles.genderRow}>
          {GENDERS.map((g) => (
            <Button
              key={g}
              title={g}
              onPress={() => set('gender', g)}
              variant={form.gender === g ? 'primary' : 'outline'}
              style={styles.genderBtn}
            />
          ))}
        </View>

        <Input label="Address 1 *" placeholder="flat / house number, building" value={form.address1} onChangeText={(v) => set('address1', v)} />
        <Input label="Address 2" placeholder="street / locality" value={form.address2} onChangeText={(v) => set('address2', v)} />
        <Input label="Address 3" placeholder="landmark (optional)" value={form.address3} onChangeText={(v) => set('address3', v)} />
        <Input label="City *" placeholder="city" value={form.city} onChangeText={(v) => set('city', v)} />
        <Input label="Pincode *" placeholder="6-digit pincode" value={form.pincode} onChangeText={(v) => set('pincode', v)} keyboardType="numeric" maxLength={6} />

        <View style={styles.btnRow}>
          <Button title="BACK" onPress={() => router.back()} variant="outline" style={styles.btnHalf} />
          <Button title="CONTINUE" onPress={handleContinue} loading={loading} style={styles.btnHalf} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.white },
  container: { padding: 24 },
  logo: { width: 200, height: 60, alignSelf: 'center', marginBottom: 12, marginTop: 8 },
  title: { fontSize: 20, fontWeight: '700', color: Colors.primary, textAlign: 'center', marginBottom: 4 },
  subtitle: { fontSize: 15, fontWeight: '600', textAlign: 'center', marginBottom: 20, color: Colors.textPrimary },
  fieldLabel: { fontSize: 13, color: Colors.textSecondary, fontWeight: '500', marginBottom: 8 },
  genderRow: { flexDirection: 'row', gap: 8, marginBottom: 16 },
  genderBtn: { flex: 1, height: 40 },
  btnRow: { flexDirection: 'row', gap: 12, marginTop: 8 },
  btnHalf: { flex: 1 },
});
