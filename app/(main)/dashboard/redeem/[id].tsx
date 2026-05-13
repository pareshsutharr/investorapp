import { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import ScreenHeader from '../../../../src/components/common/ScreenHeader';
import Input from '../../../../src/components/common/Input';
import Button from '../../../../src/components/common/Button';
import { Colors } from '../../../../constants/Colors';
import { placeRedeemOrderApi } from '../../../../src/api/portfolio';

export default function RedeemScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [redeemAll, setRedeemAll] = useState(false);
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRedeem = async () => {
    if (!redeemAll && !amount.trim()) {
      Alert.alert('Error', 'Please enter amount or select Redeem All');
      return;
    }
    Alert.alert(
      'Confirm Redemption',
      redeemAll ? 'Redeem all units from this folio?' : `Redeem ₹${amount} from this folio?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Confirm',
          onPress: async () => {
            setLoading(true);
            try {
              const res = await placeRedeemOrderApi({
                folioNo: id,
                amount: redeemAll ? undefined : Number(amount),
                redeemAll,
              });
              console.log('REDEEM RESPONSE:', JSON.stringify(res.data, null, 2));
              Alert.alert('Success', 'Redemption order placed successfully', [
                { text: 'OK', onPress: () => router.back() },
              ]);
            } catch (err: any) {
              console.error('REDEEM ERROR:', JSON.stringify(err?.response?.data, null, 2));
              Alert.alert('Error', err?.response?.data?.Error || err?.response?.data?.message || 'Redemption failed');
            } finally {
              setLoading(false);
            }
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScreenHeader title="Redeem" />
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <View style={styles.card}>
          <Text style={styles.folioLabel}>Folio No.</Text>
          <Text style={styles.folioValue}>{id}</Text>
        </View>

        <View style={styles.optionRow}>
          <TouchableOpacity style={styles.option} onPress={() => setRedeemAll(false)}>
            <View style={[styles.radio, !redeemAll && styles.radioActive]} />
            <Text style={styles.optionLabel}>Partial Redemption</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.option} onPress={() => setRedeemAll(true)}>
            <View style={[styles.radio, redeemAll && styles.radioActive]} />
            <Text style={styles.optionLabel}>Redeem All</Text>
          </TouchableOpacity>
        </View>

        {!redeemAll && (
          <Input
            label="Amount (₹) *"
            placeholder="Enter amount to redeem"
            value={amount}
            onChangeText={setAmount}
            keyboardType="numeric"
          />
        )}

        <Text style={styles.disclaimer}>
          Redemption proceeds will be credited to your registered bank account within 2-3 business days.
        </Text>

        <Button title="PLACE REDEMPTION ORDER" onPress={handleRedeem} loading={loading} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.white },
  container: { padding: 24 },
  card: { backgroundColor: Colors.background, borderRadius: 10, padding: 14, marginBottom: 20 },
  folioLabel: { fontSize: 12, color: Colors.textTertiary, marginBottom: 2 },
  folioValue: { fontSize: 16, fontWeight: '700', color: Colors.primary },
  optionRow: { flexDirection: 'row', gap: 20, marginBottom: 20 },
  option: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  radio: { width: 20, height: 20, borderRadius: 10, borderWidth: 2, borderColor: Colors.border },
  radioActive: { borderColor: Colors.primary, backgroundColor: Colors.primary },
  optionLabel: { fontSize: 14, color: Colors.textPrimary },
  disclaimer: { fontSize: 12, color: Colors.textSecondary, lineHeight: 18, marginBottom: 24, fontStyle: 'italic' },
});
