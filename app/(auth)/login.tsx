import { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, Image, Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import Input from '../../src/components/common/Input';
import Button from '../../src/components/common/Button';
import { Colors } from '../../constants/Colors';
import { loginApi } from '../../src/api/auth';
import { useAuthStore } from '../../src/store/authStore';
import { extractClientIdFromToken } from '../../src/utils/jwt';

export default function LoginScreen() {
  const router = useRouter();
  const { setAuth } = useAuthStore();
  const [userId, setUserId] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!userId.trim() || !password.trim()) {
      Alert.alert('Error', 'Please enter User ID and Password');
      return;
    }
    setLoading(true);
    try {
      const res = await loginApi({ username: userId.trim(), password });
      console.log('LOGIN RESPONSE:', JSON.stringify(res.data, null, 2));

      if (!res.data?.isSuccess) {
        Alert.alert('Login Failed', res.data?.AuthTokenDetails?.Error || 'Login failed');
        return;
      }

      const token = res.data.AuthTokenDetails?.access_token;
      if (!token) {
        Alert.alert('Login Failed', 'Could not read auth token from server response');
        return;
      }

      const loginUser = res.data.loginUser;
      const name = loginUser?.Name || userId;
      const email = loginUser?.Email || userId;
      const initials = name
        .split(' ')
        .map((w: string) => w[0] || '')
        .join('')
        .toUpperCase()
        .slice(0, 2);

      const clientId = extractClientIdFromToken(token);

      await setAuth(token, {
        userId: String(loginUser?.UserId || ''),
        clientId,
        name,
        email,
        initials,
        profilePhoto: loginUser?.UserImage || undefined,
      });

      router.replace('/(main)/home');
    } catch (err: any) {
      console.error('LOGIN ERROR:', JSON.stringify(err?.response?.data, null, 2));
      const msg =
        err?.response?.data?.Error ||
        err?.response?.data?.message ||
        err?.response?.data?.Message ||
        err?.message ||
        'Login failed';
      Alert.alert('Login Failed', msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <Image source={require('../../assets/images/icon.png')} style={styles.logo} resizeMode="contain" />

        <View style={styles.iconCircle}>
          <Text style={styles.iconEmoji}>🔐</Text>
        </View>

        <Text style={styles.title}>Log In</Text>

        <Input
          label="User ID / Email ID"
          placeholder="Enter User ID or Email"
          leftIcon="person-outline"
          value={userId}
          onChangeText={setUserId}
          autoCapitalize="none"
          keyboardType="email-address"
        />

        <Input
          label="Password"
          placeholder="Enter Password"
          leftIcon="lock-closed-outline"
          isPassword
          value={password}
          onChangeText={setPassword}
        />

        <TouchableOpacity
          onPress={() => router.push('/(auth)/forgot-password')}
          style={styles.forgotRow}
        >
          <Text style={styles.forgotText}>Forgot Password?</Text>
        </TouchableOpacity>

        <Button title="LOG IN" onPress={handleLogin} loading={loading} style={styles.loginBtn} />

        <TouchableOpacity onPress={() => router.push('/(auth)/signup')}>
          <Text style={styles.signupText}>
            New User? <Text style={styles.signupLink}>Sign Up</Text>
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.white },
  container: { padding: 24, alignItems: 'stretch' },
  logo: { width: 220, height: 70, alignSelf: 'center', marginBottom: 24, marginTop: 12 },
  iconCircle: {
    width: 80, height: 80, borderRadius: 40,
    backgroundColor: Colors.background,
    alignSelf: 'center',
    alignItems: 'center', justifyContent: 'center',
    marginBottom: 20,
  },
  iconEmoji: { fontSize: 36 },
  title: { fontSize: 22, fontWeight: '700', color: Colors.primary, textAlign: 'center', marginBottom: 28 },
  forgotRow: { alignSelf: 'flex-end', marginBottom: 24, marginTop: -8 },
  forgotText: { fontSize: 14, color: Colors.textPrimary, textDecorationLine: 'underline' },
  loginBtn: { marginBottom: 24 },
  signupText: { fontSize: 14, color: Colors.textSecondary, textAlign: 'center' },
  signupLink: { color: Colors.primary, fontWeight: '700' },
});
