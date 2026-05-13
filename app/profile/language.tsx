import { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import ScreenHeader from '../../src/components/common/ScreenHeader';
import { Colors } from '../../constants/Colors';
import { changeLanguageApi } from '../../src/api/profile';

const LANGUAGES = [
  { code: 'en', label: 'English', native: 'English' },
  { code: 'hi', label: 'Hindi', native: 'हिन्दी' },
  { code: 'mr', label: 'Marathi', native: 'मराठी' },
  { code: 'gu', label: 'Gujarati', native: 'ગુજરાતી' },
  { code: 'ta', label: 'Tamil', native: 'தமிழ்' },
  { code: 'te', label: 'Telugu', native: 'తెలుగు' },
  { code: 'ml', label: 'Malayalam', native: 'മലയാളം' },
  { code: 'kn', label: 'Kannada', native: 'ಕನ್ನಡ' },
];

export default function LanguageScreen() {
  const [selected, setSelected] = useState('en');

  const handleSelect = async (code: string) => {
    setSelected(code);
    try {
      await changeLanguageApi(code);
    } catch {}
    Alert.alert('Language Changed', `Language set to ${LANGUAGES.find(l => l.code === code)?.label}`);
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScreenHeader title="Language Change" />
      <View style={styles.iconCircle}><Text style={styles.icon}>🔤</Text></View>
      <ScrollView contentContainerStyle={styles.container}>
        {LANGUAGES.map((lang) => (
          <TouchableOpacity key={lang.code} style={styles.row} onPress={() => handleSelect(lang.code)}>
            <View style={[styles.radio, selected === lang.code && styles.radioActive]}>
              {selected === lang.code && <View style={styles.radioDot} />}
            </View>
            <View style={styles.langInfo}>
              <Text style={styles.langNative}>{lang.native}</Text>
              <Text style={styles.langLabel}>{lang.label}</Text>
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.white },
  iconCircle: { width: 80, height: 80, borderRadius: 40, backgroundColor: Colors.background, alignSelf: 'center', alignItems: 'center', justifyContent: 'center', marginVertical: 20 },
  icon: { fontSize: 32 },
  container: { paddingHorizontal: 16, paddingBottom: 24 },
  row: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.white, borderRadius: 8, padding: 16, marginBottom: 8, borderWidth: 1, borderColor: Colors.border },
  radio: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: Colors.border, alignItems: 'center', justifyContent: 'center', marginRight: 14 },
  radioActive: { borderColor: Colors.green },
  radioDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: Colors.green },
  langInfo: {},
  langNative: { fontSize: 15, fontWeight: '600', color: Colors.textPrimary },
  langLabel: { fontSize: 12, color: Colors.textSecondary },
});
