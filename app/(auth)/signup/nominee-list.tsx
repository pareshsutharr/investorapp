import { View, Text, StyleSheet, ScrollView, Image } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import Button from '../../../src/components/common/Button';
import { Colors } from '../../../constants/Colors';

export default function NomineeListScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container}>
        <Image source={require('../../../assets/images/icon.png')} style={styles.logo} resizeMode="contain" />
        <Text style={styles.title}>Sign Up</Text>
        <Text style={styles.subtitle}>Nominee Saved</Text>

        <View style={styles.card}>
          <Text style={styles.cardText}>✅ Your nominee details have been saved successfully.</Text>
          <Text style={styles.cardSub}>You can update your nominees anytime from your profile settings.</Text>
        </View>

        <View style={styles.btnRow}>
          <Button title="BACK" onPress={() => router.back()} variant="outline" style={styles.btnHalf} />
          <Button title="CONTINUE" onPress={() => router.push('/(auth)/signup/signature')} style={styles.btnHalf} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.white },
  container: { padding: 24 },
  logo: { width: 200, height: 60, alignSelf: 'center', marginBottom: 12, marginTop: 8 },
  title: { fontSize: 20, fontWeight: '700', color: Colors.primary, textAlign: 'center', marginBottom: 4 },
  subtitle: { fontSize: 15, fontWeight: '600', textAlign: 'center', marginBottom: 20, color: Colors.textPrimary },
  card: { backgroundColor: Colors.background, borderRadius: 12, padding: 20, marginBottom: 32, alignItems: 'center' },
  cardText: { fontSize: 15, fontWeight: '600', color: Colors.textPrimary, textAlign: 'center', marginBottom: 8 },
  cardSub: { fontSize: 13, color: Colors.textSecondary, textAlign: 'center', lineHeight: 20 },
  btnRow: { flexDirection: 'row', gap: 12 },
  btnHalf: { flex: 1 },
});
