import { useState } from 'react';
import { View, Text, StyleSheet, Image, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import Input from '../../src/components/common/Input';
import Button from '../../src/components/common/Button';
import { Colors } from '../../constants/Colors';
import { forgotPasswordApi } from '../../src/api/auth';

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSend = async () => {
    if (!email.trim()) {
      Alert.alert('Error', 'Please enter your Email ID');
      return;
    }
    setLoading(true);
    try {
      await forgotPasswordApi(email.trim());
      Alert.alert('Success', 'Password reset link sent to your email', [
        { text: 'OK', onPress: () => router.back() },
      ]);
    } catch (err: any) {
      Alert.alert('Error', err?.response?.data?.Error || err?.response?.data?.message || 'Failed to send reset email');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        <Image source={require('../../assets/images/icon.png')} style={styles.logo} resizeMode="contain" />

        <View style={styles.iconCircle}>
          <Text style={styles.icon}>🔑</Text>
        </View>

        <Text style={styles.title}>Forgot Password</Text>

        <Input
          label="Email ID"
          placeholder="Enter email ID"
          leftIcon="mail-outline"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
          containerStyle={styles.input}
        />

        <Button title="SEND" onPress={handleSend} loading={loading} style={styles.sendBtn} />

        <Text style={styles.backText} onPress={() => router.back()}>
          Back to Login
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.white },
  container: { flex: 1, padding: 24, alignItems: 'stretch' },
  logo: { width: 220, height: 70, alignSelf: 'center', marginBottom: 28, marginTop: 12 },
  iconCircle: {
    width: 80, height: 80, borderRadius: 40,
    backgroundColor: Colors.background,
    alignSelf: 'center', alignItems: 'center', justifyContent: 'center',
    marginBottom: 20,
  },
  icon: { fontSize: 36 },
  title: { fontSize: 20, fontWeight: '700', color: Colors.primary, textAlign: 'center', marginBottom: 28 },
  input: { marginBottom: 24 },
  sendBtn: { marginBottom: 24 },
  backText: {
    fontSize: 14, color: Colors.textPrimary,
    textDecorationLine: 'underline', textAlign: 'center',
  },
});
