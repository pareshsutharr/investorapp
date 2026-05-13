import { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Alert, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import ScreenHeader from '../../src/components/common/ScreenHeader';
import Input from '../../src/components/common/Input';
import Button from '../../src/components/common/Button';
import { Colors } from '../../constants/Colors';
import { changePasswordApi } from '../../src/api/auth';
import { getClientProfileInfoApi } from '../../src/api/profile';
import { useAuthStore } from '../../src/store/authStore';
import { useRouter } from 'expo-router';

export default function ChangePasswordScreen() {
  const router = useRouter();
  const { user } = useAuthStore();
  const [form, setForm] = useState({ current: '', newPass: '', confirm: '' });
  const [loading, setLoading] = useState(false);
  const [mobileNo, setMobileNo] = useState('');
  const set = (k: string, v: string) => setForm((f) => ({ ...f, [k]: v }));

  // Fetch mobile number from profile (server identifies users by MobileNo)
  useEffect(() => {
    const clientId = user?.clientId || user?.userId || '';
    if (!clientId) return;
    getClientProfileInfoApi(clientId)
      .then((res) => {
        const data = res.data?.ClientProfileDetail || res.data?.Data?.Model || res.data;
        const mobile = data?.PrimaryMobileNo || data?.MobileNo || data?.Mobile || '';
        setMobileNo(mobile);
      })
      .catch(() => {});
  }, [user?.clientId]);

  const handleChange = async () => {
    if (!form.current.trim()) {
      Alert.alert('Error', 'Please enter your current password');
      return;
    }
    if (form.newPass.length < 8) {
      Alert.alert('Error', 'New password must be at least 8 characters');
      return;
    }
    if (form.newPass !== form.confirm) {
      Alert.alert('Error', 'New passwords do not match');
      return;
    }
    if (form.newPass === form.current) {
      Alert.alert('Error', 'New password must be different from your current password');
      return;
    }

    setLoading(true);
    try {
      console.log('[CHANGE PASSWORD] clientId:', user?.clientId, 'email:', user?.email, 'mobile:', mobileNo);

      const res = await changePasswordApi({
        clientId: user?.clientId || '',
        userId: user?.userId || '',
        userName: user?.userName || '',
        emailId: user?.email || '',
        mobileNo,
        currentPassword: form.current,
        newPassword: form.newPass,
        confirmPassword: form.confirm,
      });

      const body = res.data;
      console.log('[CHANGE PASSWORD RESPONSE]', JSON.stringify(body, null, 2));

      // Server uses "Success" (capital S) as the flag
      const isSuccess =
        body?.Success === true ||
        body?.isSuccess === true ||
        body?.IsSuccess === true;

      if (!isSuccess) {
        const msg =
          body?.Error ||
          body?.error ||
          body?.Message ||
          body?.message ||
          'Password change failed. Please verify your current password.';
        Alert.alert('Error', String(msg));
        return;
      }

      Alert.alert(
        'Password Changed',
        'Your password has been updated successfully.',
        [{ text: 'OK', onPress: () => router.back() }],
      );
    } catch (err: any) {
      console.log('[CHANGE PASSWORD ERROR]', err?.response?.status, JSON.stringify(err?.response?.data ?? err?.message, null, 2));
      const msg =
        err?.response?.data?.Error ||
        err?.response?.data?.error ||
        err?.response?.data?.message ||
        err?.response?.data?.Message ||
        'Failed to change password. Please check your current password.';
      Alert.alert('Error', msg);
    } finally {
      setLoading(false);
    }
  };

  const passwordsMatch = form.newPass && form.confirm && form.newPass === form.confirm;
  const passwordsMismatch = form.newPass && form.confirm && form.newPass !== form.confirm;

  return (
    <SafeAreaView style={styles.safe}>
      <ScreenHeader title="Change Password" />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          contentContainerStyle={styles.container}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.iconCircle}>
            <Ionicons name="lock-closed-outline" size={32} color={Colors.primary} />
          </View>

          <Text style={styles.hint}>
            Enter your current password and choose a new one with at least 8 characters.
          </Text>

          <Input
            label="Current Password"
            isPassword
            placeholder="Enter current password"
            leftIcon="lock-closed-outline"
            value={form.current}
            onChangeText={(v) => set('current', v)}
            returnKeyType="next"
          />

          <Input
            label="New Password"
            isPassword
            placeholder="Min. 8 characters"
            leftIcon="lock-open-outline"
            value={form.newPass}
            onChangeText={(v) => set('newPass', v)}
            returnKeyType="next"
          />

          <Input
            label="Confirm New Password"
            isPassword
            placeholder="Re-enter new password"
            leftIcon="lock-open-outline"
            value={form.confirm}
            onChangeText={(v) => set('confirm', v)}
            returnKeyType="done"
            onSubmitEditing={handleChange}
          />

          {/* Inline match indicator */}
          {(passwordsMatch || passwordsMismatch) && (
            <View style={styles.matchRow}>
              <Ionicons
                name={passwordsMatch ? 'checkmark-circle' : 'close-circle'}
                size={16}
                color={passwordsMatch ? Colors.green : Colors.red}
              />
              <Text style={[styles.matchText, { color: passwordsMatch ? Colors.green : Colors.red }]}>
                {passwordsMatch ? 'Passwords match' : 'Passwords do not match'}
              </Text>
            </View>
          )}

          <View style={{ height: 24 }} />

          <Button
            title="CHANGE PASSWORD"
            onPress={handleChange}
            loading={loading}
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.white },
  container: { padding: 24, paddingBottom: 40 },
  iconCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: Colors.primary + '12',
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  hint: {
    fontSize: 13,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 24,
  },
  matchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: -4,
    marginBottom: 4,
  },
  matchText: { fontSize: 12, fontWeight: '500' },
});
