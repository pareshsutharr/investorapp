import { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Image, TouchableOpacity, Alert } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import Button from '../../../src/components/common/Button';
import { Colors } from '../../../constants/Colors';
import { saveFatcaDetailsApi } from '../../../src/api/auth';

const OCCUPATIONS = ['Business', 'Services', 'Retired', 'Housewife', 'Government', 'Others'];
const WEALTH_SOURCES = ['Business Income', 'Ancestral Property', 'Rental Income', 'Royalty', 'Others'];

export default function OccupationScreen() {
  const router = useRouter();
  const { placeOfBirth, annualIncome } = useLocalSearchParams<{ placeOfBirth: string; annualIncome: string }>();

  const [occupation, setOccupation] = useState('');
  const [wealthSource, setWealthSource] = useState('');
  const [notPEP, setNotPEP] = useState(true);
  const [isIndian, setIsIndian] = useState(true);
  const [loading, setLoading] = useState(false);

  const handleContinue = async () => {
    if (!occupation) {
      Alert.alert('Error', 'Please select your occupation');
      return;
    }
    if (!wealthSource) {
      Alert.alert('Error', 'Please select your source of wealth');
      return;
    }
    setLoading(true);
    try {
      const res = await saveFatcaDetailsApi({
        placeOfBirth: placeOfBirth || '',
        annualIncome: annualIncome || '',
        occupation,
        sourceOfWealth: wealthSource,
        isPoliticallyExposed: !notPEP,
        isIndianResident: isIndian,
      });
      console.log('FATCA RESPONSE:', JSON.stringify(res.data, null, 2));
      router.push('/(auth)/signup/nominee');
    } catch (err: any) {
      console.error('FATCA ERROR:', JSON.stringify(err?.response?.data, null, 2));
      Alert.alert('Error', err?.response?.data?.Error || err?.response?.data?.message || err?.response?.data?.Message || 'Failed to save FATCA details');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <Image source={require('../../../assets/images/icon.png')} style={styles.logo} resizeMode="contain" />
        <Text style={styles.title}>Sign Up</Text>
        <Text style={styles.subtitle}>Occupation & Source of Wealth</Text>

        <Text style={styles.sectionLabel}>Occupation *</Text>
        <View style={styles.grid}>
          {OCCUPATIONS.map((o) => (
            <TouchableOpacity key={o} style={[styles.chip, occupation === o && styles.chipActive]} onPress={() => setOccupation(o)}>
              <Text style={[styles.chipText, occupation === o && styles.chipTextActive]}>{o}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.sectionLabel}>Source of Wealth *</Text>
        <View style={styles.grid}>
          {WEALTH_SOURCES.map((w) => (
            <TouchableOpacity key={w} style={[styles.chip, wealthSource === w && styles.chipActive]} onPress={() => setWealthSource(w)}>
              <Text style={[styles.chipText, wealthSource === w && styles.chipTextActive]}>{w}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <TouchableOpacity style={styles.checkRow} onPress={() => setNotPEP(!notPEP)}>
          <View style={[styles.checkbox, notPEP && styles.checkboxActive]}>
            {notPEP && <Text style={styles.checkmark}>✓</Text>}
          </View>
          <Text style={styles.checkLabel}>I am not a Politically Exposed Person</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.checkRow} onPress={() => setIsIndian(!isIndian)}>
          <View style={[styles.checkbox, isIndian && styles.checkboxActive]}>
            {isIndian && <Text style={styles.checkmark}>✓</Text>}
          </View>
          <Text style={styles.checkLabel}>I am an Indian Resident</Text>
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
  subtitle: { fontSize: 15, fontWeight: '600', textAlign: 'center', marginBottom: 20, color: Colors.textPrimary },
  sectionLabel: { fontSize: 14, fontWeight: '600', color: Colors.textPrimary, marginBottom: 10, marginTop: 4 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 },
  chip: { paddingHorizontal: 14, paddingVertical: 10, borderRadius: 8, backgroundColor: Colors.background, borderWidth: 1, borderColor: Colors.border },
  chipActive: { backgroundColor: Colors.green, borderColor: Colors.green },
  chipText: { fontSize: 13, color: Colors.textPrimary },
  chipTextActive: { color: Colors.white, fontWeight: '600' },
  checkRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 14 },
  checkbox: { width: 22, height: 22, borderRadius: 4, borderWidth: 1.5, borderColor: Colors.border, marginRight: 10, alignItems: 'center', justifyContent: 'center' },
  checkboxActive: { backgroundColor: Colors.green, borderColor: Colors.green },
  checkmark: { color: Colors.white, fontSize: 14, fontWeight: '700' },
  checkLabel: { fontSize: 14, color: Colors.textPrimary, flex: 1 },
  btnRow: { flexDirection: 'row', gap: 12, marginTop: 16 },
  btnHalf: { flex: 1 },
});
