import { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Image, TouchableOpacity, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import Input from '../../../src/components/common/Input';
import Button from '../../../src/components/common/Button';
import { Colors } from '../../../constants/Colors';
import { saveNomineeApi } from '../../../src/api/auth';

const RELATIONS = ['Father', 'Mother', 'Spouse', 'Son', 'Daughter', 'Brother', 'Sister', 'Other'];
const ID_TYPES = ['Aadhaar', 'PAN', 'Passport', 'Driving License'];

export default function NomineeScreen() {
  const router = useRouter();
  const [addNominee, setAddNominee] = useState(false);
  const [form, setForm] = useState({ fullName: '', isMinor: false, relation: '', idType: '', idNumber: '' });
  const [loading, setLoading] = useState(false);
  const set = (k: string, v: any) => setForm((f) => ({ ...f, [k]: v }));

  const handleContinue = async () => {
    if (addNominee) {
      if (!form.fullName.trim() || !form.relation || !form.idType || !form.idNumber.trim()) {
        Alert.alert('Error', 'Please fill all nominee details');
        return;
      }
    }
    setLoading(true);
    try {
      const res = await saveNomineeApi({
        addNominee,
        nominees: addNominee
          ? [{
              fullName: form.fullName.trim(),
              isMinor: form.isMinor,
              relation: form.relation,
              idType: form.idType,
              idNumber: form.idNumber.trim(),
              percentage: 100,
            }]
          : [],
      });
      console.log('NOMINEE RESPONSE:', JSON.stringify(res.data, null, 2));
      router.push('/(auth)/signup/signature');
    } catch (err: any) {
      console.error('NOMINEE ERROR:', JSON.stringify(err?.response?.data, null, 2));
      Alert.alert('Error', err?.response?.data?.Error || err?.response?.data?.message || err?.response?.data?.Message || 'Failed to save nominee details');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <Image source={require('../../../assets/images/icon.png')} style={styles.logo} resizeMode="contain" />
        <Text style={styles.title}>Sign Up</Text>
        <Text style={styles.subtitle}>Nominee Details</Text>

        <Text style={styles.question}>Do you want to add Nominee Details? *</Text>
        <View style={styles.radioRow}>
          {['Yes', 'No'].map((opt) => (
            <TouchableOpacity key={opt} style={styles.radio} onPress={() => setAddNominee(opt === 'Yes')}>
              <View style={[styles.radioCircle, addNominee === (opt === 'Yes') && styles.radioActive]} />
              <Text style={styles.radioLabel}>{opt}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.hint}>You can add up to 3 nominees for your account.</Text>

        {addNominee && (
          <View style={styles.nomineeForm}>
            <Text style={styles.formTitle}>Nominee Details</Text>
            <Input label="Full Name *" placeholder="full name" value={form.fullName} onChangeText={(v) => set('fullName', v)} />

            <Text style={styles.fieldLabel}>Minor?</Text>
            <View style={styles.radioRow}>
              {['Yes', 'No'].map((opt) => (
                <TouchableOpacity key={opt} style={styles.radio} onPress={() => set('isMinor', opt === 'Yes')}>
                  <View style={[styles.radioCircle, form.isMinor === (opt === 'Yes') && styles.radioActive]} />
                  <Text style={styles.radioLabel}>{opt}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.fieldLabel}>Relation *</Text>
            <View style={styles.chipGrid}>
              {RELATIONS.map((r) => (
                <TouchableOpacity key={r} style={[styles.chip, form.relation === r && styles.chipActive]} onPress={() => set('relation', r)}>
                  <Text style={[styles.chipText, form.relation === r && styles.chipTextActive]}>{r}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.fieldLabel}>ID Type *</Text>
            <View style={styles.chipGrid}>
              {ID_TYPES.map((t) => (
                <TouchableOpacity key={t} style={[styles.chip, form.idType === t && styles.chipActive]} onPress={() => set('idType', t)}>
                  <Text style={[styles.chipText, form.idType === t && styles.chipTextActive]}>{t}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <Input label="ID Number *" placeholder="ID number" value={form.idNumber} onChangeText={(v) => set('idNumber', v)} />
          </View>
        )}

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
  question: { fontSize: 14, color: Colors.textPrimary, marginBottom: 10 },
  radioRow: { flexDirection: 'row', gap: 20, marginBottom: 12 },
  radio: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  radioCircle: { width: 20, height: 20, borderRadius: 10, borderWidth: 2, borderColor: Colors.border },
  radioActive: { borderColor: Colors.green, backgroundColor: Colors.green },
  radioLabel: { fontSize: 14, color: Colors.textPrimary },
  hint: { fontSize: 12, color: Colors.textSecondary, marginBottom: 20 },
  nomineeForm: { marginBottom: 16 },
  formTitle: { fontSize: 15, fontWeight: '700', color: Colors.textPrimary, marginBottom: 16 },
  fieldLabel: { fontSize: 13, color: Colors.textSecondary, marginBottom: 8, fontWeight: '500' },
  chipGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 },
  chip: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 8, backgroundColor: Colors.background, borderWidth: 1, borderColor: Colors.border },
  chipActive: { backgroundColor: Colors.green, borderColor: Colors.green },
  chipText: { fontSize: 12, color: Colors.textPrimary },
  chipTextActive: { color: Colors.white, fontWeight: '600' },
  btnRow: { flexDirection: 'row', gap: 12, marginTop: 8 },
  btnHalf: { flex: 1 },
});
