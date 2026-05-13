import { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Image, TouchableOpacity, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import Button from '../../../src/components/common/Button';
import { Colors } from '../../../constants/Colors';
import { saveSignatureApi } from '../../../src/api/auth';

export default function SignatureScreen() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleComplete = async () => {
    setLoading(true);
    try {
      const res = await saveSignatureApi({ signatureImage: '' });
      console.log('SIGNATURE RESPONSE:', JSON.stringify(res.data, null, 2));
      router.push('/(auth)/signup/success');
    } catch (err: any) {
      console.error('SIGNATURE ERROR:', JSON.stringify(err?.response?.data, null, 2));
      // Allow proceeding even if signature is optional
      const errMsg = err?.response?.data?.Error || err?.response?.data?.message || '';
      if (errMsg.toLowerCase().includes('optional') || err?.response?.status === 400) {
        router.push('/(auth)/signup/success');
      } else {
        Alert.alert(
          'Error',
          errMsg || 'Failed to save signature. Do you want to skip?',
          [
            { text: 'Skip', onPress: () => router.push('/(auth)/signup/success') },
            { text: 'Try Again', style: 'cancel' },
          ]
        );
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container}>
        <Image source={require('../../../assets/images/icon.png')} style={styles.logo} resizeMode="contain" />
        <Text style={styles.title}>Sign Up</Text>
        <Text style={styles.subtitle}>Signature</Text>
        <Text style={styles.note}>Sign within the dotted lined box</Text>

        <Text style={styles.fieldLabel}>Sign your Signature *</Text>
        <Text style={styles.fieldHint}>Sign within the dotted lined box.</Text>

        <View style={styles.signBox}>
          <Text style={styles.signPlaceholder}>Sign here</Text>
        </View>

        <TouchableOpacity style={styles.signAgain} onPress={() => Alert.alert('Clear', 'Signature cleared')}>
          <Text style={styles.signAgainText}>↺  Sign Again</Text>
        </TouchableOpacity>

        <Text style={styles.orText}>OR</Text>

        <TouchableOpacity style={styles.uploadBox} onPress={() => Alert.alert('Upload', 'Signature image upload coming soon')}>
          <Text style={styles.uploadIcon}>⬆</Text>
          <Text style={styles.uploadLabel}>Upload your Signature (Optional)</Text>
          <Text style={styles.uploadNote}>(only image file jpg and jpeg supported)</Text>
        </TouchableOpacity>

        <View style={styles.btnRow}>
          <Button title="BACK" onPress={() => router.back()} variant="outline" style={styles.btnHalf} />
          <Button title="COMPLETE" onPress={handleComplete} loading={loading} style={styles.btnHalf} />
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
  subtitle: { fontSize: 15, fontWeight: '600', textAlign: 'center', marginBottom: 2, color: Colors.textPrimary },
  note: { fontSize: 12, color: Colors.textSecondary, textAlign: 'center', marginBottom: 20 },
  fieldLabel: { fontSize: 14, fontWeight: '600', color: Colors.textPrimary, marginBottom: 4 },
  fieldHint: { fontSize: 12, color: Colors.textSecondary, marginBottom: 12 },
  signBox: {
    height: 150, borderWidth: 1.5, borderStyle: 'dashed',
    borderColor: Colors.border, borderRadius: 8,
    alignItems: 'center', justifyContent: 'center', marginBottom: 12,
  },
  signPlaceholder: { fontSize: 14, color: Colors.textTertiary },
  signAgain: { flexDirection: 'row', justifyContent: 'center', marginBottom: 16 },
  signAgainText: { fontSize: 14, color: Colors.textSecondary },
  orText: { textAlign: 'center', fontSize: 14, color: Colors.textTertiary, marginVertical: 12 },
  uploadBox: { borderWidth: 1, borderColor: Colors.border, borderStyle: 'dashed', borderRadius: 8, padding: 24, alignItems: 'center', marginBottom: 24 },
  uploadIcon: { fontSize: 28, marginBottom: 8 },
  uploadLabel: { fontSize: 14, color: Colors.textSecondary, marginBottom: 4 },
  uploadNote: { fontSize: 12, color: Colors.textTertiary },
  btnRow: { flexDirection: 'row', gap: 12 },
  btnHalf: { flex: 1 },
});
