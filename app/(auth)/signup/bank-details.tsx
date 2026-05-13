import { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Image, TouchableOpacity, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import Input from '../../../src/components/common/Input';
import Button from '../../../src/components/common/Button';
import { Colors } from '../../../constants/Colors';
import { saveBankDetailsApi } from '../../../src/api/auth';

const ACCOUNT_TYPES = ['Savings', 'Current', 'NRE', 'NRO'];

export default function BankDetailsScreen() {
  const router = useRouter();
  const [form, setForm] = useState({ accountNo: '', accountType: 'Savings', ifscCode: '' });
  const [loading, setLoading] = useState(false);
  const set = (k: string, v: string) => setForm((f) => ({ ...f, [k]: v }));

  const handleContinue = async () => {
    if (!form.accountNo.trim() || !form.accountType || !form.ifscCode.trim()) {
      Alert.alert('Error', 'Please fill all required fields');
      return;
    }
    if (form.ifscCode.length !== 11) {
      Alert.alert('Error', 'IFSC code must be 11 characters');
      return;
    }
    setLoading(true);
    try {
      const res = await saveBankDetailsApi({
        bankAccountNo: form.accountNo.trim(),
        bankAccountType: form.accountType,
        ifscCode: form.ifscCode.trim().toUpperCase(),
      });
      console.log('BANK DETAILS RESPONSE:', JSON.stringify(res.data, null, 2));
      router.push('/(auth)/signup/fatca');
    } catch (err: any) {
      console.error('BANK DETAILS ERROR:', JSON.stringify(err?.response?.data, null, 2));
      Alert.alert('Error', err?.response?.data?.Error || err?.response?.data?.message || err?.response?.data?.Message || 'Failed to save bank details');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <Image source={require('../../../assets/images/icon.png')} style={styles.logo} resizeMode="contain" />
        <Text style={styles.title}>Sign Up</Text>
        <Text style={styles.subtitle}>Link your Bank Details</Text>
        <Text style={styles.note}>Bank Account is required to manage funds</Text>

        <Input
          label="Bank Account Number *"
          placeholder="bank account number"
          value={form.accountNo}
          onChangeText={(v) => set('accountNo', v)}
          keyboardType="numeric"
        />

        <Text style={styles.fieldLabel}>Account Type *</Text>
        <View style={styles.typeRow}>
          {ACCOUNT_TYPES.map((t) => (
            <TouchableOpacity
              key={t}
              style={[styles.typeChip, form.accountType === t && styles.typeChipActive]}
              onPress={() => set('accountType', t)}
            >
              <Text style={[styles.typeChipText, form.accountType === t && styles.typeChipTextActive]}>{t}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <Input
          label="IFSC Code *"
          placeholder="e.g. HDFC0001234"
          value={form.ifscCode}
          onChangeText={(v) => set('ifscCode', v.toUpperCase())}
          autoCapitalize="characters"
          maxLength={11}
        />

        <Text style={styles.orText}>OR</Text>

        <TouchableOpacity style={styles.uploadBox} onPress={() => Alert.alert('Upload', 'Cancel cheque image upload coming soon')}>
          <Text style={styles.uploadIcon}>⬆</Text>
          <Text style={styles.uploadLabel}>Upload Cancel Cheque photo (Optional)</Text>
          <Text style={styles.uploadNote}>(only image file jpg and jpeg supported)</Text>
        </TouchableOpacity>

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
  subtitle: { fontSize: 15, fontWeight: '600', textAlign: 'center', marginBottom: 4, color: Colors.textPrimary },
  note: { fontSize: 12, color: Colors.textSecondary, textAlign: 'center', marginBottom: 20 },
  fieldLabel: { fontSize: 13, color: Colors.textSecondary, fontWeight: '500', marginBottom: 8 },
  typeRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 },
  typeChip: { paddingHorizontal: 16, paddingVertical: 10, borderRadius: 8, backgroundColor: Colors.background, borderWidth: 1, borderColor: Colors.border },
  typeChipActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  typeChipText: { fontSize: 13, color: Colors.textPrimary, fontWeight: '500' },
  typeChipTextActive: { color: Colors.white, fontWeight: '700' },
  orText: { textAlign: 'center', fontSize: 14, color: Colors.textTertiary, marginVertical: 12 },
  uploadBox: { borderWidth: 1, borderColor: Colors.border, borderStyle: 'dashed', borderRadius: 8, padding: 24, alignItems: 'center', marginBottom: 24 },
  uploadIcon: { fontSize: 28, marginBottom: 8 },
  uploadLabel: { fontSize: 14, color: Colors.textSecondary, marginBottom: 4 },
  uploadNote: { fontSize: 12, color: Colors.textTertiary },
  btnRow: { flexDirection: 'row', gap: 12 },
  btnHalf: { flex: 1 },
});
