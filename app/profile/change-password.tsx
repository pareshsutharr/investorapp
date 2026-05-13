import { useState } from 'react';
import { View, Text, StyleSheet, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import ScreenHeader from '../../src/components/common/ScreenHeader';
import Input from '../../src/components/common/Input';
import Button from '../../src/components/common/Button';
import { Colors } from '../../constants/Colors';
import { changePasswordApi } from '../../src/api/auth';
import { useRouter } from 'expo-router';

export default function ChangePasswordScreen() {
  const router = useRouter();
  const [form, setForm] = useState({ current: '', newPass: '', confirm: '' });
  const [loading, setLoading] = useState(false);
  const set = (k: string, v: string) => setForm((f) => ({ ...f, [k]: v }));

  const handleChange = async () => {
    if (form.newPass !== form.confirm) {
      Alert.alert('Error', 'New passwords do not match');
      return;
    }
    setLoading(true);
    try {
      await changePasswordApi({ currentPassword: form.current, newPassword: form.newPass });
      Alert.alert('Success', 'Password changed successfully', [{ text: 'OK', onPress: () => router.back() }]);
    } catch (err: any) {
      Alert.alert('Error', err?.response?.data?.message || 'Failed to change password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScreenHeader title="Change Password" />
      <View style={styles.container}>
        <View style={styles.iconCircle}><Text style={styles.icon}>🔑</Text></View>
        <Input label="Current Password" isPassword placeholder="••••••••" value={form.current} onChangeText={(v) => set('current', v)} />
        <Input label="New Password" isPassword placeholder="••••••••" value={form.newPass} onChangeText={(v) => set('newPass', v)} />
        <Input label="Confirm Password" isPassword placeholder="••••••••" value={form.confirm} onChangeText={(v) => set('confirm', v)} />
        <View style={{ flex: 1 }} />
        <Button title="CHANGE" onPress={handleChange} loading={loading} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.white },
  container: { flex: 1, padding: 24 },
  iconCircle: { width: 80, height: 80, borderRadius: 40, backgroundColor: Colors.background, alignSelf: 'center', alignItems: 'center', justifyContent: 'center', marginBottom: 24 },
  icon: { fontSize: 36 },
});
