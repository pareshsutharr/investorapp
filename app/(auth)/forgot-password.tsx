import { useState } from 'react';
import {
  View, Text, StyleSheet, Image,
  TouchableOpacity, ScrollView,
  KeyboardAvoidingView, Platform, Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../../constants/Colors';
import Button from '../../src/components/common/Button';
import Input from '../../src/components/common/Input';
import { forgotPasswordApi, resetPasswordApi } from '../../src/api/auth';

type Step = 'email' | 'reset';

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const [step, setStep] = useState<Step>('email');
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSendOTP = async () => {
    if (!email.trim()) {
      Alert.alert('Error', 'Please enter your registered email address');
      return;
    }
    setLoading(true);
    try {
      await forgotPasswordApi(email.trim());
      Alert.alert('OTP Sent', 'A password reset OTP has been sent to your email.');
      setStep('reset');
    } catch (err: any) {
      const msg =
        err?.response?.data?.Error ||
        err?.response?.data?.message ||
        err?.response?.data?.Message ||
        'Failed to send OTP. Please check your email and try again.';
      Alert.alert('Error', msg);
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async () => {
    if (!otp.trim()) {
      Alert.alert('Error', 'Please enter the OTP from your email');
      return;
    }
    if (newPassword.length < 8) {
      Alert.alert('Error', 'New password must be at least 8 characters');
      return;
    }
    if (newPassword !== confirmPassword) {
      Alert.alert('Error', 'Passwords do not match');
      return;
    }
    setLoading(true);
    try {
      await resetPasswordApi({ emailId: email.trim(), otp: otp.trim(), newPassword, confirmPassword });
      Alert.alert(
        'Password Reset',
        'Your password has been reset successfully. Please log in with your new password.',
        [{ text: 'OK', onPress: () => router.replace('/(auth)/login') }],
      );
    } catch (err: any) {
      const msg =
        err?.response?.data?.Error ||
        err?.response?.data?.message ||
        err?.response?.data?.Message ||
        'Password reset failed. Please check your OTP and try again.';
      Alert.alert('Error', msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Image source={require('../../assets/images/icon.png')} style={styles.logo} resizeMode="contain" />

          <View style={styles.card}>
            <View style={styles.iconCircle}>
              <Ionicons name="lock-open-outline" size={32} color={Colors.primary} />
            </View>

            <Text style={styles.cardTitle}>
              {step === 'email' ? 'Forgot Password?' : 'Reset Password'}
            </Text>
            <Text style={styles.cardSub}>
              {step === 'email'
                ? 'Enter your registered email address. We will send you a one-time password (OTP) to reset your password.'
                : `Enter the OTP sent to ${email} and choose a new password.`}
            </Text>

            {step === 'email' ? (
              <>
                <Input
                  label="Registered Email"
                  placeholder="Enter your email address"
                  leftIcon="mail-outline"
                  value={email}
                  onChangeText={setEmail}
                  autoCapitalize="none"
                  keyboardType="email-address"
                  returnKeyType="done"
                  onSubmitEditing={handleSendOTP}
                />
                <Button
                  title="SEND OTP"
                  onPress={handleSendOTP}
                  loading={loading}
                  style={styles.actionBtn}
                />
              </>
            ) : (
              <>
                <Input
                  label="OTP"
                  placeholder="Enter OTP from email"
                  leftIcon="key-outline"
                  value={otp}
                  onChangeText={setOtp}
                  keyboardType="numeric"
                  returnKeyType="next"
                />
                <Input
                  label="New Password"
                  placeholder="Min. 8 characters"
                  leftIcon="lock-open-outline"
                  isPassword
                  value={newPassword}
                  onChangeText={setNewPassword}
                  returnKeyType="next"
                />
                <Input
                  label="Confirm New Password"
                  placeholder="Re-enter new password"
                  leftIcon="lock-closed-outline"
                  isPassword
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  returnKeyType="done"
                  onSubmitEditing={handleResetPassword}
                />
                <Button
                  title="RESET PASSWORD"
                  onPress={handleResetPassword}
                  loading={loading}
                  style={styles.actionBtn}
                />
                <TouchableOpacity onPress={() => { setStep('email'); setOtp(''); }} style={styles.resendRow}>
                  <Text style={styles.resendText}>Didn't receive OTP? </Text>
                  <Text style={styles.resendLink}>Resend</Text>
                </TouchableOpacity>
              </>
            )}

            <TouchableOpacity onPress={() => router.back()} style={styles.linkRow}>
              <Ionicons name="arrow-back-outline" size={16} color={Colors.primary} />
              <Text style={styles.linkText}>Back to Login</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  flex: { flex: 1 },
  scroll: { padding: 20, paddingBottom: 40, flexGrow: 1, justifyContent: 'center' },
  logo: { width: 200, height: 60, alignSelf: 'center', marginBottom: 28 },
  card: {
    backgroundColor: Colors.white, borderRadius: 16, padding: 24,
    shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 10,
    shadowOffset: { width: 0, height: 2 }, elevation: 2,
  },
  iconCircle: {
    width: 72, height: 72, borderRadius: 36,
    backgroundColor: Colors.primary + '12',
    alignSelf: 'center', alignItems: 'center', justifyContent: 'center', marginBottom: 16,
  },
  cardTitle: {
    fontSize: 20, fontWeight: '700', color: Colors.textPrimary,
    textAlign: 'center', marginBottom: 8,
  },
  cardSub: {
    fontSize: 13, color: Colors.textSecondary, textAlign: 'center',
    lineHeight: 20, marginBottom: 20,
  },
  actionBtn: { marginBottom: 12 },
  resendRow: { flexDirection: 'row', justifyContent: 'center', marginBottom: 16 },
  resendText: { fontSize: 13, color: Colors.textSecondary },
  resendLink: { fontSize: 13, color: Colors.primary, fontWeight: '600' },
  linkRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 6, paddingVertical: 4,
  },
  linkText: { fontSize: 14, color: Colors.primary, fontWeight: '500' },
});
