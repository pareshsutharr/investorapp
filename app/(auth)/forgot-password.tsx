import {
  View, Text, StyleSheet, Image,
  TouchableOpacity, ScrollView,
  KeyboardAvoidingView, Platform, Linking,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../../constants/Colors';
import Button from '../../src/components/common/Button';

const RESET_URL = 'https://admin.growthavenues.in/forgot-password';

export default function ForgotPasswordScreen() {
  const router = useRouter();

  const handleOpenWebPortal = () => {
    Linking.openURL(RESET_URL).catch(() => {
      // fallback: show the URL to copy
    });
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Image
            source={require('../../assets/images/icon.png')}
            style={styles.logo}
            resizeMode="contain"
          />

          <View style={styles.card}>
            <View style={styles.iconCircle}>
              <Ionicons name="lock-open-outline" size={32} color={Colors.primary} />
            </View>

            <Text style={styles.cardTitle}>Forgot Password?</Text>
            <Text style={styles.cardSub}>
              Password reset is handled through our secure web portal. Tap the button below to open it in your browser.
            </Text>

            <View style={styles.stepsBox}>
              <View style={styles.step}>
                <View style={styles.stepNum}><Text style={styles.stepNumText}>1</Text></View>
                <Text style={styles.stepText}>Tap "Reset via Website" below</Text>
              </View>
              <View style={styles.step}>
                <View style={styles.stepNum}><Text style={styles.stepNumText}>2</Text></View>
                <Text style={styles.stepText}>Enter your registered email address</Text>
              </View>
              <View style={styles.step}>
                <View style={styles.stepNum}><Text style={styles.stepNumText}>3</Text></View>
                <Text style={styles.stepText}>Check your email for the reset link</Text>
              </View>
              <View style={styles.step}>
                <View style={styles.stepNum}><Text style={styles.stepNumText}>4</Text></View>
                <Text style={styles.stepText}>Come back and log in with your new password</Text>
              </View>
            </View>

            <Button
              title="RESET VIA WEBSITE"
              onPress={handleOpenWebPortal}
              style={styles.actionBtn}
            />

            <View style={styles.urlRow}>
              <Ionicons name="globe-outline" size={14} color={Colors.textSecondary} />
              <Text style={styles.urlText}>admin.growthavenues.in/forgot-password</Text>
            </View>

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
  stepsBox: {
    backgroundColor: Colors.background || '#f8f9fa',
    borderRadius: 12, padding: 16, marginBottom: 20, gap: 12,
  },
  step: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  stepNum: {
    width: 24, height: 24, borderRadius: 12,
    backgroundColor: Colors.primary, alignItems: 'center', justifyContent: 'center',
  },
  stepNumText: { color: Colors.white, fontSize: 12, fontWeight: '700' },
  stepText: { flex: 1, fontSize: 13, color: Colors.textPrimary, lineHeight: 18 },
  actionBtn: { marginBottom: 12 },
  urlRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 4, marginBottom: 20,
  },
  urlText: { fontSize: 11, color: Colors.textSecondary },
  linkRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 6, paddingVertical: 4,
  },
  linkText: { fontSize: 14, color: Colors.primary, fontWeight: '500' },
});
