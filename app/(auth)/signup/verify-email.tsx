import { useState } from 'react';
import { View, Text, StyleSheet, Image, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import Input from '../../../src/components/common/Input';
import Button from '../../../src/components/common/Button';
import { Colors } from '../../../constants/Colors';

export default function VerifyEmailScreen() {
  const router = useRouter();
  const [email, setEmail] = useState('');

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        <Image source={require('../../../assets/images/icon.png')} style={styles.logo} resizeMode="contain" />
        <Text style={styles.title}>Sign Up</Text>
        <Text style={styles.subtitle}>Confirm your E-mail to start KYC Verification</Text>

        <Input
          label="Email ID *"
          placeholder="Enter email ID"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          containerStyle={styles.input}
        />

        <Text style={styles.orText}>OR</Text>

        <Button
          title="  Continue with Google"
          onPress={() => Alert.alert('Google', 'Google Sign-In coming soon')}
          variant="outline"
          style={styles.googleBtn}
        />

        <View style={styles.footer}>
          <Button title="BACK" onPress={() => router.back()} variant="outline" style={styles.btnHalf} />
          <Button title="CONTINUE" onPress={() => router.push('/(auth)/signup/pan-details')} style={styles.btnHalf} />
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.white },
  container: { flex: 1, padding: 24 },
  logo: { width: 220, height: 70, alignSelf: 'center', marginBottom: 16, marginTop: 8 },
  title: { fontSize: 20, fontWeight: '700', color: Colors.primary, textAlign: 'center', marginBottom: 6 },
  subtitle: { fontSize: 14, color: Colors.textSecondary, textAlign: 'center', marginBottom: 24 },
  input: { marginBottom: 16 },
  orText: { textAlign: 'center', fontSize: 14, color: Colors.textTertiary, marginVertical: 16 },
  googleBtn: { marginBottom: 32 },
  footer: { flexDirection: 'row', gap: 12, position: 'absolute', bottom: 24, left: 24, right: 24 },
  btnHalf: { flex: 1 },
});
