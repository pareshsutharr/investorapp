import { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Image, TouchableOpacity, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import Input from '../../../src/components/common/Input';
import Button from '../../../src/components/common/Button';
import { Colors } from '../../../constants/Colors';
import { savePanDetailsApi } from '../../../src/api/auth';

function ProgressBar({ step }: { step: number }) {
  const steps = ['PAN Details', 'Address', 'Bank', 'FATCA', 'Nominee'];
  return (
    <View style={pb.container}>
      {steps.map((s, i) => (
        <View key={s} style={pb.step}>
          <View style={[pb.circle, i < step ? pb.circleActive : null]}>
            <Text style={[pb.pct, i < step ? pb.pctActive : null]}>{i + 1}</Text>
          </View>
          <Text style={[pb.label, i < step ? pb.labelActive : null]}>{s}</Text>
        </View>
      ))}
    </View>
  );
}

const pb = StyleSheet.create({
  container: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 24, paddingHorizontal: 4 },
  step: { alignItems: 'center', flex: 1 },
  circle: { width: 32, height: 32, borderRadius: 16, backgroundColor: Colors.border, alignItems: 'center', justifyContent: 'center', marginBottom: 4 },
  circleActive: { backgroundColor: Colors.primary },
  pct: { fontSize: 12, fontWeight: '700', color: Colors.textTertiary },
  pctActive: { color: Colors.white },
  label: { fontSize: 10, color: Colors.textTertiary, textAlign: 'center' },
  labelActive: { color: Colors.primary, fontWeight: '600' },
});

export default function PanDetailsScreen() {
  const router = useRouter();
  const [form, setForm] = useState({ fullName: '', dob: '', panNo: '' });
  const [loading, setLoading] = useState(false);
  const set = (k: string, v: string) => setForm((f) => ({ ...f, [k]: v }));

  const handleContinue = async () => {
    if (!form.fullName.trim() || !form.dob.trim() || !form.panNo.trim()) {
      Alert.alert('Error', 'Please fill all required fields');
      return;
    }
    if (form.panNo.length !== 10) {
      Alert.alert('Error', 'PAN Card number must be 10 characters');
      return;
    }
    setLoading(true);
    try {
      const res = await savePanDetailsApi({
        fullName: form.fullName.trim(),
        dateOfBirth: form.dob.trim(),
        panCardNo: form.panNo.trim().toUpperCase(),
      });
      console.log('PAN DETAILS RESPONSE:', JSON.stringify(res.data, null, 2));
      router.push('/(auth)/signup/address-details');
    } catch (err: any) {
      console.error('PAN DETAILS ERROR:', JSON.stringify(err?.response?.data, null, 2));
      Alert.alert('Error', err?.response?.data?.Error || err?.response?.data?.message || err?.response?.data?.Message || 'Failed to save PAN details');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <Image source={require('../../../assets/images/icon.png')} style={styles.logo} resizeMode="contain" />
        <Text style={styles.title}>Sign Up</Text>
        <Text style={styles.subtitle}>Enter your PAN Details</Text>
        <Text style={styles.note}>PAN Card is mandatory for investing in India</Text>

        <ProgressBar step={1} />

        <Input label="Full Name (As per PAN Card) *" placeholder="Full name" value={form.fullName} onChangeText={(v) => set('fullName', v)} />
        <Input
          label="Date of Birth *"
          placeholder="DD/MM/YYYY"
          value={form.dob}
          onChangeText={(v) => set('dob', v)}
          keyboardType="numeric"
          maxLength={10}
        />
        <Input
          label="PAN Card Number *"
          placeholder="e.g. ABCDE1234F"
          value={form.panNo}
          onChangeText={(v) => set('panNo', v.toUpperCase())}
          autoCapitalize="characters"
          maxLength={10}
        />

        <Text style={styles.orText}>OR</Text>

        <TouchableOpacity style={styles.uploadBox} onPress={() => Alert.alert('Upload', 'PAN card image upload coming soon')}>
          <Text style={styles.uploadIcon}>⬆</Text>
          <Text style={styles.uploadLabel}>Upload your PAN Card (Optional)</Text>
          <Text style={styles.uploadNote}>(only image file jpg and jpeg supported)</Text>
        </TouchableOpacity>

        <View style={styles.secureRow}>
          <Text style={styles.secureText}>🔒 Your Information is safe and encrypted</Text>
        </View>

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
  subtitle: { fontSize: 16, fontWeight: '600', textAlign: 'center', marginBottom: 4, color: Colors.textPrimary },
  note: { fontSize: 12, color: Colors.textSecondary, textAlign: 'center', marginBottom: 20 },
  orText: { textAlign: 'center', fontSize: 14, color: Colors.textTertiary, marginVertical: 12 },
  uploadBox: { borderWidth: 1, borderColor: Colors.border, borderStyle: 'dashed', borderRadius: 8, padding: 24, alignItems: 'center', marginBottom: 16 },
  uploadIcon: { fontSize: 28, marginBottom: 8 },
  uploadLabel: { fontSize: 14, color: Colors.textSecondary, marginBottom: 4 },
  uploadNote: { fontSize: 12, color: Colors.textTertiary },
  secureRow: { alignItems: 'center', marginBottom: 24 },
  secureText: { fontSize: 12, color: Colors.textSecondary },
  btnRow: { flexDirection: 'row', gap: 12 },
  btnHalf: { flex: 1 },
});
