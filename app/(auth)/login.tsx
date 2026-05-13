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
import { tokenFromLoginResponse, userFromLoginResponse } from '../../src/utils/auth';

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

      const token = tokenFromLoginResponse(res.data);
      if (!token) {
        Alert.alert('Login Failed', 'Could not read auth token from server response');
        return;
      }

      const enteredUserName = userId.trim();
      const loginUser = userFromLoginResponse(res.data);
      const name = loginUser?.Name || userId;
      const email = loginUser?.Email ?? loginUser?.Email ?? '';
      const userName: string =
        loginUser?.UserName ??
        loginUser?.UserName1 ??
        loginUser?.username ??
        enteredUserName;
      const initials = name
        .split(' ')
        .map((w: string) => w[0] || '')
        .join('')
        .toUpperCase()
        .slice(0, 2);

      // ClientId: prefer explicit field, then parse from username "CDB-792-13" → "13"
      const clientIdFromUser = String(
        loginUser?.ClientId ?? loginUser?.clientId ?? ''
      );
      // Username format: CDB-{SiteId}-{ClientId}
      const clientIdFromUsername = userName.includes('-')
        ? userName.split('-').pop() ?? ''
        : '';
      const clientId =
        clientIdFromUser ||
        clientIdFromUsername ||
        String(loginUser?.UserId ?? '');
      const siteMemberId = String(
        loginUser?.SiteMemberId ??
        loginUser?.SiteMemberID ??
        loginUser?.SiteMemberid ??
        loginUser?.AddUser ??
        loginUser?.UserId ??
        ''
      );

      // ClientCode / UCC — assigned by exchange / SEBI
      const clientCode = String(
        loginUser?.ClientCode ?? loginUser?.clientCode ??
        loginUser?.UCC ?? loginUser?.ucc ?? ''
      );

      console.log('[AUTH] clientId:', clientId, '| siteMemberId:', siteMemberId, '| clientCode:', clientCode, '| userName:', userName);

      await setAuth(token, {
        userId: String(loginUser?.UserId ?? ''),
        clientId,
        siteMemberId,
        clientCode,
        userName,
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
