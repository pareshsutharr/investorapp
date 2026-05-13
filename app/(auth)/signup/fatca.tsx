import { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Image, TouchableOpacity, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import Input from '../../../src/components/common/Input';
import Button from '../../../src/components/common/Button';
import { Colors } from '../../../constants/Colors';

const INCOME_RANGES = [
  'Below 1 Lacs',
  'Between 1 to 5 Lacs',
  'Between 5 to 10 Lacs',
  'Between 10 to 25 Lacs',
  'Between 25 Lacs to 1 Crore',
  'Above 1 Crore',
];

export default function FATCAScreen() {
  const router = useRouter();
  const [placeOfBirth, setPlaceOfBirth] = useState('');
  const [income, setIncome] = useState('Below 1 Lacs');

  const handleContinue = () => {
    if (!placeOfBirth.trim()) {
      Alert.alert('Error', 'Please enter your place of birth');
      return;
    }
    router.push({
      pathname: '/(auth)/signup/occupation',
      params: { placeOfBirth: placeOfBirth.trim(), annualIncome: income },
    });
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <Image source={require('../../../assets/images/icon.png')} style={styles.logo} resizeMode="contain" />
        <Text style={styles.title}>Sign Up</Text>
        <Text style={styles.subtitle}>FATCA Details</Text>

        <Input
          label="Place of Birth *"
          placeholder="city / town where you were born"
          value={placeOfBirth}
          onChangeText={setPlaceOfBirth}
        />

        <Text style={styles.sectionLabel}>Annual Income</Text>
        <Text style={styles.sectionSub}>Select your earning range</Text>
        <View style={styles.incomeGrid}>
          {INCOME_RANGES.map((r) => (
            <TouchableOpacity
              key={r}
              style={[styles.incomeChip, income === r && styles.incomeChipActive]}
              onPress={() => setIncome(r)}
            >
              <Text style={[styles.incomeChipText, income === r && styles.incomeChipTextActive]}>{r}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.btnRow}>
          <Button title="BACK" onPress={() => router.back()} variant="outline" style={styles.btnHalf} />
          <Button title="CONTINUE" onPress={handleContinue} style={styles.btnHalf} />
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
  sectionLabel: { fontSize: 14, fontWeight: '600', color: Colors.textPrimary, marginBottom: 4 },
  sectionSub: { fontSize: 12, color: Colors.textSecondary, marginBottom: 12 },
  incomeGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 32 },
  incomeChip: { paddingHorizontal: 14, paddingVertical: 10, borderRadius: 8, backgroundColor: Colors.background, borderWidth: 1, borderColor: Colors.border },
  incomeChipActive: { backgroundColor: Colors.green, borderColor: Colors.green },
  incomeChipText: { fontSize: 13, color: Colors.textPrimary },
  incomeChipTextActive: { color: Colors.white, fontWeight: '600' },
  btnRow: { flexDirection: 'row', gap: 12 },
  btnHalf: { flex: 1 },
});
