import { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import ScreenHeader from '../../src/components/common/ScreenHeader';
import Button from '../../src/components/common/Button';
import { Colors } from '../../constants/Colors';
import { setMPinApi } from '../../src/api/auth';
import { useRouter } from 'expo-router';

const KEYS = ['1','2','3','4','5','6','7','8','9','.','0','⌫'];

export default function SetPINScreen() {
  const router = useRouter();
  const [pin, setPin] = useState('');
  const [loading, setLoading] = useState(false);

  const handleKey = (k: string) => {
    if (k === '⌫') setPin((p) => p.slice(0, -1));
    else if (pin.length < 4) setPin((p) => p + k);
  };

  const handleGenerate = async () => {
    if (pin.length < 4) {
      Alert.alert('Error', 'Please enter a 4-digit PIN');
      return;
    }
    setLoading(true);
    try {
      await setMPinApi(pin);
      Alert.alert('Success', 'PIN set successfully', [{ text: 'OK', onPress: () => router.back() }]);
    } catch (err: any) {
      Alert.alert('Error', err?.response?.data?.message || 'Failed to set PIN');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScreenHeader title="Set PIN" />
      <View style={styles.container}>
        <View style={styles.iconCircle}><Text style={styles.icon}>○ ○ ○</Text></View>
        <Text style={styles.label}>Generate New PIN</Text>
        <View style={styles.pinDots}>
          {[0,1,2,3].map((i) => (
            <View key={i} style={[styles.pinBox, pin.length > i && styles.pinBoxFilled]}>
              <Text style={styles.pinChar}>{pin[i] || ''}</Text>
            </View>
          ))}
        </View>
        <Button title="GENERATE" onPress={handleGenerate} loading={loading} style={styles.generateBtn} />
        <View style={styles.keypad}>
          {KEYS.map((k) => (
            <TouchableOpacity key={k} style={styles.key} onPress={() => handleKey(k)}>
              {k === '⌫' ? (
                <Ionicons name="backspace-outline" size={22} color={Colors.textPrimary} />
              ) : (
                <Text style={styles.keyText}>{k}</Text>
              )}
            </TouchableOpacity>
          ))}
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.white },
  container: { flex: 1, padding: 24 },
  iconCircle: { width: 80, height: 80, borderRadius: 40, backgroundColor: Colors.background, alignSelf: 'center', alignItems: 'center', justifyContent: 'center', marginBottom: 20 },
  icon: { fontSize: 18, color: Colors.textTertiary },
  label: { fontSize: 14, fontWeight: '600', color: Colors.textPrimary, textAlign: 'center', marginBottom: 16 },
  pinDots: { flexDirection: 'row', justifyContent: 'center', gap: 12, marginBottom: 24 },
  pinBox: { width: 50, height: 55, borderWidth: 1.5, borderColor: Colors.border, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  pinBoxFilled: { borderColor: Colors.primary },
  pinChar: { fontSize: 22, fontWeight: '700', color: Colors.primary },
  generateBtn: { marginBottom: 20 },
  keypad: { flex: 1, flexDirection: 'row', flexWrap: 'wrap' },
  key: { width: '33.33%', height: 60, alignItems: 'center', justifyContent: 'center' },
  keyText: { fontSize: 22, color: Colors.textPrimary },
});
