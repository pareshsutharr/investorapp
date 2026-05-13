import { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, Image, Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import Button from '../../src/components/common/Button';
import Input from '../../src/components/common/Input';
import { Colors } from '../../constants/Colors';
import { loginApi } from '../../src/api/auth';
import { useAuthStore } from '../../src/store/authStore';
import { tokenFromLoginResponse, userFromLoginResponse } from '../../src/utils/auth';

const TABS = ['Fingerprint', 'M-Pin', 'Password'] as const;
type Tab = typeof TABS[number];

export default function LoginBiometricScreen() {
  const router = useRouter();
  const { user, setAuth } = useAuthStore();
  const [activeTab, setActiveTab] = useState<Tab>('Fingerprint');
  const [mpin, setMpin] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    setLoading(true);
    try {
      const payload =
        activeTab === 'M-Pin'
          ? { userId: user?.email || '', password: mpin, loginType: 'mpin' }
          : { userId: user?.email || '', password, loginType: 'password' };
      const res = await loginApi(payload);
      const token = tokenFromLoginResponse(res.data);
      const userData = userFromLoginResponse(res.data);
      if (!token) {
        Alert.alert('Login Failed', 'Could not read auth token from server response');
        return;
      }
      await setAuth(token, { ...user!, ...userData });
      router.replace('/(main)/home');
    } catch (err: any) {
      Alert.alert('Login Failed', err?.response?.data?.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        <Image source={require('../../assets/images/icon.png')} style={styles.logo} resizeMode="contain" />

        <View style={styles.avatarCircle}>
          <Text style={styles.initials}>{user?.initials || 'U'}</Text>
        </View>

        <Text style={styles.welcomeText}>Welcome, {user?.name || 'User'}</Text>

        <View style={styles.tabRow}>
          {TABS.map((tab) => (
            <TouchableOpacity
              key={tab}
              style={[styles.tab, activeTab === tab && styles.tabActive]}
              onPress={() => setActiveTab(tab)}
            >
              <Text style={[styles.tabText, activeTab === tab && styles.tabTextActive]}>{tab}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {activeTab === 'Fingerprint' && (
          <Button
            title="LOGIN WITH FINGERPRINT"
            onPress={() => Alert.alert('Biometric', 'Use device biometrics to authenticate')}
            style={styles.actionBtn}
          />
        )}

        {activeTab === 'M-Pin' && (
          <>
            <Input
              placeholder="Enter M-Pin"
              isPassword
              value={mpin}
              onChangeText={setMpin}
              keyboardType="numeric"
              maxLength={4}
              containerStyle={styles.inputContainer}
            />
            <Button title="LOGIN WITH M-PIN" onPress={handleLogin} loading={loading} style={styles.actionBtn} />
          </>
        )}

        {activeTab === 'Password' && (
          <>
            <Input
              placeholder="Enter Password"
              isPassword
              value={password}
              onChangeText={setPassword}
              containerStyle={styles.inputContainer}
            />
            <Button title="LOGIN WITH PASSWORD" onPress={handleLogin} loading={loading} style={styles.actionBtn} />
          </>
        )}

        <TouchableOpacity onPress={() => router.replace('/(auth)/login')} style={styles.addUser}>
          <Text style={styles.addUserText}>Want to add another user?</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.white },
  container: { flex: 1, padding: 24, alignItems: 'center' },
  logo: { width: 220, height: 70, marginBottom: 28, marginTop: 12 },
  avatarCircle: {
    width: 80, height: 80, borderRadius: 40,
    backgroundColor: Colors.background,
    alignItems: 'center', justifyContent: 'center',
    marginBottom: 16,
  },
  initials: { fontSize: 28, fontWeight: '700', color: Colors.green },
  welcomeText: { fontSize: 16, fontWeight: '700', color: Colors.primary, marginBottom: 24 },
  tabRow: {
    flexDirection: 'row',
    backgroundColor: Colors.background,
    borderRadius: 30,
    padding: 4,
    marginBottom: 28,
    width: '100%',
  },
  tab: { flex: 1, paddingVertical: 8, alignItems: 'center', borderRadius: 26 },
  tabActive: { backgroundColor: Colors.green },
  tabText: { fontSize: 14, fontWeight: '500', color: Colors.textSecondary },
  tabTextActive: { color: Colors.white, fontWeight: '700' },
  inputContainer: { width: '100%', marginBottom: 8 },
  actionBtn: { width: '100%' },
  addUser: { position: 'absolute', bottom: 32 },
  addUserText: { fontSize: 14, color: Colors.textPrimary, textDecorationLine: 'underline' },
});
