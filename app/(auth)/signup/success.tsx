import { useEffect } from 'react';
import { View, Text, StyleSheet, Image } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import Button from '../../../src/components/common/Button';
import { Colors } from '../../../constants/Colors';

export default function RegistrationSuccessScreen() {
  const router = useRouter();

  useEffect(() => {
    const timer = setTimeout(() => router.replace('/(auth)/login'), 30000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        <Image source={require('../../../assets/images/icon.png')} style={styles.logo} resizeMode="contain" />

        <View style={styles.content}>
          <Text style={styles.heading}>You have Successfully Completed{'\n'}the Registration Process !</Text>
          <Text style={styles.body}>We are delighted to welcome you to our platform.{'\n'}You will receive a series of emails shortly:</Text>
          <Text style={styles.redirect}>You will be redirected to the Login page{'\n'}within 30 seconds.</Text>
        </View>

        <Button title="CLICK TO LOGIN" onPress={() => router.replace('/(auth)/login')} style={styles.btn} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.white },
  container: { flex: 1, padding: 24, alignItems: 'center' },
  logo: { width: 200, height: 60, marginTop: 16, marginBottom: 60 },
  content: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  heading: { fontSize: 18, fontWeight: '700', color: Colors.primary, textAlign: 'center', marginBottom: 24, lineHeight: 26 },
  body: { fontSize: 14, color: Colors.textSecondary, textAlign: 'center', lineHeight: 22, marginBottom: 20 },
  redirect: { fontSize: 14, color: Colors.textSecondary, textAlign: 'center', lineHeight: 22 },
  btn: { width: '100%', marginBottom: 24 },
});
