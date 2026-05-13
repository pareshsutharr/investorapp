import { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, Image, TouchableOpacity,
  Alert, Modal, TextInput, ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import Input from '../../../src/components/common/Input';
import Button from '../../../src/components/common/Button';
import { Colors } from '../../../constants/Colors';
import {
  registerApi,
  sendEmailOTPApi,
  verifyEmailOTPApi,
  sendMobileOTPApi,
  verifyMobileOTPApi,
} from '../../../src/api/auth';

export default function SignupStep1() {
  const router = useRouter();
  const [form, setForm] = useState({
    firstName: '', middleName: '', lastName: '',
    emailId: '', mobileNo: '', referralCode: '',
  });
  const [loading, setLoading] = useState(false);

  // Email OTP state
  const [emailVerified, setEmailVerified] = useState(false);
  const [emailOTPSent, setEmailOTPSent] = useState(false);
  const [emailOTPLoading, setEmailOTPLoading] = useState(false);
  const [showEmailOTPModal, setShowEmailOTPModal] = useState(false);
  const [emailOTP, setEmailOTP] = useState('');

  // Mobile OTP state
  const [mobileVerified, setMobileVerified] = useState(false);
  const [mobileOTPSent, setMobileOTPSent] = useState(false);
  const [mobileOTPLoading, setMobileOTPLoading] = useState(false);
  const [showMobileOTPModal, setShowMobileOTPModal] = useState(false);
  const [mobileOTP, setMobileOTP] = useState('');

  const set = (key: string, val: string) => setForm((f) => ({ ...f, [key]: val }));

  // ── Send Email OTP ──────────────────────────────────────────────
  const handleSendEmailOTP = async () => {
    if (!form.emailId.trim()) {
      Alert.alert('Error', 'Please enter email ID first');
      return;
    }
    setEmailOTPLoading(true);
    try {
      const res = await sendEmailOTPApi(form.emailId.trim());
      console.log('SEND EMAIL OTP RESPONSE:', JSON.stringify(res.data, null, 2));
      setEmailOTPSent(true);
      setShowEmailOTPModal(true);
    } catch (err: any) {
      console.error('EMAIL OTP ERROR:', JSON.stringify(err?.response?.data, null, 2));
      Alert.alert('Error', err?.response?.data?.Error || err?.response?.data?.message || err?.response?.data?.Message || 'Failed to send email OTP');
    } finally {
      setEmailOTPLoading(false);
    }
  };

  // ── Verify Email OTP ────────────────────────────────────────────
  const handleVerifyEmailOTP = async () => {
    if (!emailOTP.trim()) {
      Alert.alert('Error', 'Please enter the OTP');
      return;
    }
    setEmailOTPLoading(true);
    try {
      await verifyEmailOTPApi(form.emailId.trim(), emailOTP.trim());
      setEmailVerified(true);
      setShowEmailOTPModal(false);
      setEmailOTP('');
      Alert.alert('✅ Email Verified', 'Your email has been verified successfully');
    } catch (err: any) {
      console.error('VERIFY EMAIL OTP ERROR:', JSON.stringify(err?.response?.data, null, 2));
      Alert.alert('Invalid OTP', err?.response?.data?.Error || err?.response?.data?.message || err?.response?.data?.Message || 'OTP is incorrect or expired');
    } finally {
      setEmailOTPLoading(false);
    }
  };

  // ── Send Mobile OTP ─────────────────────────────────────────────
  const handleSendMobileOTP = async () => {
    if (!form.mobileNo.trim()) {
      Alert.alert('Error', 'Please enter mobile number first');
      return;
    }
    if (form.mobileNo.length < 10) {
      Alert.alert('Error', 'Please enter a valid 10-digit mobile number');
      return;
    }
    setMobileOTPLoading(true);
    try {
      const res = await sendMobileOTPApi(form.mobileNo.trim());
      console.log('SEND MOBILE OTP RESPONSE:', JSON.stringify(res.data, null, 2));
      setMobileOTPSent(true);
      setShowMobileOTPModal(true);
    } catch (err: any) {
      console.error('MOBILE OTP ERROR:', JSON.stringify(err?.response?.data, null, 2));
      Alert.alert('Error', err?.response?.data?.Error || err?.response?.data?.message || err?.response?.data?.Message || 'Failed to send mobile OTP');
    } finally {
      setMobileOTPLoading(false);
    }
  };

  // ── Verify Mobile OTP ───────────────────────────────────────────
  const handleVerifyMobileOTP = async () => {
    if (!mobileOTP.trim()) {
      Alert.alert('Error', 'Please enter the OTP');
      return;
    }
    setMobileOTPLoading(true);
    try {
      await verifyMobileOTPApi(form.mobileNo.trim(), mobileOTP.trim());
      setMobileVerified(true);
      setShowMobileOTPModal(false);
      setMobileOTP('');
      Alert.alert('✅ Mobile Verified', 'Your mobile number has been verified successfully');
    } catch (err: any) {
      console.error('VERIFY MOBILE OTP ERROR:', JSON.stringify(err?.response?.data, null, 2));
      Alert.alert('Invalid OTP', err?.response?.data?.Error || err?.response?.data?.message || err?.response?.data?.Message || 'OTP is incorrect or expired');
    } finally {
      setMobileOTPLoading(false);
    }
  };

  // ── NEXT / Register ─────────────────────────────────────────────
  const handleNext = async () => {
    if (!form.firstName || !form.lastName || !form.emailId || !form.mobileNo) {
      Alert.alert('Error', 'Please fill all required fields');
      return;
    }
    if (!emailVerified) {
      Alert.alert('Verify Email', 'Please verify your email address first');
      return;
    }
    if (!mobileVerified) {
      Alert.alert('Verify Mobile', 'Please verify your mobile number first');
      return;
    }
    setLoading(true);
    try {
      const res = await registerApi(form);
      console.log('REGISTER RESPONSE:', JSON.stringify(res.data, null, 2));
      router.push('/(auth)/signup/pan-details');
    } catch (err: any) {
      console.error('REGISTER ERROR:', JSON.stringify(err?.response?.data, null, 2));
      Alert.alert('Error', err?.response?.data?.Error || err?.response?.data?.message || err?.response?.data?.Message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <Image source={require('../../../assets/images/icon.png')} style={styles.logo} resizeMode="contain" />
        <Text style={styles.title}>Sign Up</Text>

        {/* Name fields */}
        <View style={styles.section}>
          <Text style={styles.sectionNote}>Preferably entered as per PAN Card</Text>
          <Input label="First Name *" placeholder="first name" value={form.firstName} onChangeText={(v) => set('firstName', v)} />
          <Input label="Middle Name" placeholder="middle name" value={form.middleName} onChangeText={(v) => set('middleName', v)} />
          <Input label="Last Name *" placeholder="last name" value={form.lastName} onChangeText={(v) => set('lastName', v)} />
        </View>

        {/* Email with Verify button */}
        <View style={styles.fieldWithAction}>
          <Input
            label="Email ID *"
            placeholder="email id"
            value={form.emailId}
            onChangeText={(v) => { set('emailId', v); setEmailVerified(false); }}
            keyboardType="email-address"
            autoCapitalize="none"
            containerStyle={styles.inputFlex}
          />
          <TouchableOpacity
            style={[styles.verifyBtn, emailVerified && styles.verifiedBtn]}
            onPress={emailVerified ? undefined : handleSendEmailOTP}
            disabled={emailOTPLoading}
          >
            {emailOTPLoading
              ? <ActivityIndicator size="small" color={Colors.white} />
              : <Text style={styles.verifyBtnText}>{emailVerified ? '✓ Verified' : emailOTPSent ? 'Resend' : 'Verify'}</Text>
            }
          </TouchableOpacity>
        </View>

        {/* Mobile with Verify button */}
        <View style={styles.section}>
          <Text style={styles.sectionNote}>Preferably linked to Aadhar Card</Text>
          <View style={styles.fieldWithAction}>
            <Input
              label="Mobile Number *"
              placeholder="mobile number"
              value={form.mobileNo}
              onChangeText={(v) => { set('mobileNo', v); setMobileVerified(false); }}
              keyboardType="phone-pad"
              maxLength={10}
              containerStyle={styles.inputFlex}
            />
            <TouchableOpacity
              style={[styles.verifyBtn, mobileVerified && styles.verifiedBtn, { marginTop: 22 }]}
              onPress={mobileVerified ? undefined : handleSendMobileOTP}
              disabled={mobileOTPLoading}
            >
              {mobileOTPLoading
                ? <ActivityIndicator size="small" color={Colors.white} />
                : <Text style={styles.verifyBtnText}>{mobileVerified ? '✓ Verified' : mobileOTPSent ? 'Resend' : 'Verify'}</Text>
              }
            </TouchableOpacity>
          </View>
        </View>

        <TouchableOpacity onPress={() => Alert.alert('Referral', 'Enter referral code if you have one')}>
          <Text style={styles.referral}>Have a Referral Code?</Text>
        </TouchableOpacity>

        <View style={styles.btnRow}>
          <Button title="BACK TO LOGIN" onPress={() => router.back()} variant="outline" style={styles.btnHalf} />
          <Button title="NEXT" onPress={handleNext} loading={loading} style={styles.btnHalf} />
        </View>
      </ScrollView>

      {/* Email OTP Modal */}
      <OTPModal
        visible={showEmailOTPModal}
        title="Verify Email"
        subtitle={`Enter the OTP sent to\n${form.emailId}`}
        otp={emailOTP}
        onChangeOTP={setEmailOTP}
        onVerify={handleVerifyEmailOTP}
        onResend={handleSendEmailOTP}
        onClose={() => setShowEmailOTPModal(false)}
        loading={emailOTPLoading}
      />

      {/* Mobile OTP Modal */}
      <OTPModal
        visible={showMobileOTPModal}
        title="Verify Mobile"
        subtitle={`Enter the OTP sent to\n+91 ${form.mobileNo}`}
        otp={mobileOTP}
        onChangeOTP={setMobileOTP}
        onVerify={handleVerifyMobileOTP}
        onResend={handleSendMobileOTP}
        onClose={() => setShowMobileOTPModal(false)}
        loading={mobileOTPLoading}
      />
    </SafeAreaView>
  );
}

// ── OTP Modal Component ──────────────────────────────────────────
function OTPModal({
  visible, title, subtitle, otp, onChangeOTP,
  onVerify, onResend, onClose, loading,
}: {
  visible: boolean; title: string; subtitle: string;
  otp: string; onChangeOTP: (v: string) => void;
  onVerify: () => void; onResend: () => void;
  onClose: () => void; loading: boolean;
}) {
  return (
    <Modal visible={visible} transparent animationType="slide">
      <View style={modal.overlay}>
        <View style={modal.sheet}>
          <Text style={modal.title}>{title}</Text>
          <Text style={modal.subtitle}>{subtitle}</Text>

          <TextInput
            style={modal.otpInput}
            value={otp}
            onChangeText={onChangeOTP}
            keyboardType="numeric"
            maxLength={6}
            placeholder="Enter OTP"
            placeholderTextColor={Colors.textTertiary}
            textAlign="center"
          />

          <Button
            title="VERIFY OTP"
            onPress={onVerify}
            loading={loading}
            style={modal.verifyBtn}
          />

          <View style={modal.footer}>
            <TouchableOpacity onPress={onResend}>
              <Text style={modal.resendText}>Resend OTP</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={onClose}>
              <Text style={modal.cancelText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.white },
  container: { padding: 24 },
  logo: { width: 220, height: 70, alignSelf: 'center', marginBottom: 16, marginTop: 8 },
  title: { fontSize: 20, fontWeight: '700', color: Colors.primary, textAlign: 'center', marginBottom: 20 },
  section: { backgroundColor: Colors.background, borderRadius: 8, padding: 16, marginBottom: 16 },
  sectionNote: { fontSize: 12, color: Colors.textSecondary, marginBottom: 12, textAlign: 'center' },
  fieldWithAction: { flexDirection: 'row', alignItems: 'flex-end', gap: 8, marginBottom: 16 },
  inputFlex: { flex: 1, marginBottom: 0 },
  verifyBtn: {
    backgroundColor: Colors.primary, borderRadius: 8,
    paddingHorizontal: 14, height: 50, justifyContent: 'center', minWidth: 72,
  },
  verifiedBtn: { backgroundColor: Colors.green },
  verifyBtnText: { color: Colors.white, fontSize: 13, fontWeight: '700' },
  referral: { fontSize: 14, color: Colors.textTertiary, textDecorationLine: 'underline', marginBottom: 24 },
  btnRow: { flexDirection: 'row', gap: 12 },
  btnHalf: { flex: 1 },
});

const modal = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  sheet: { backgroundColor: Colors.white, borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 28 },
  title: { fontSize: 18, fontWeight: '700', color: Colors.primary, textAlign: 'center', marginBottom: 8 },
  subtitle: { fontSize: 14, color: Colors.textSecondary, textAlign: 'center', marginBottom: 24, lineHeight: 20 },
  otpInput: {
    borderWidth: 1.5, borderColor: Colors.border, borderRadius: 10,
    fontSize: 24, fontWeight: '700', color: Colors.textPrimary,
    paddingVertical: 14, letterSpacing: 8, marginBottom: 20,
  },
  verifyBtn: { marginBottom: 16 },
  footer: { flexDirection: 'row', justifyContent: 'space-between' },
  resendText: { fontSize: 14, color: Colors.primary, fontWeight: '600' },
  cancelText: { fontSize: 14, color: Colors.textTertiary },
});
