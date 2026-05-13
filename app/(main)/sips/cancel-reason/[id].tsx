import { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import ScreenHeader from '../../../../src/components/common/ScreenHeader';
import Input from '../../../../src/components/common/Input';
import Button from '../../../../src/components/common/Button';
import { Colors } from '../../../../constants/Colors';
import { cancelSIPApi } from '../../../../src/api/sips';

const REASONS = [
  'Goals Achieved',
  'Financial Constraint',
  'Switching to Another Fund',
  'Market Conditions',
  'Not Happy with Returns',
  'Others',
];

export default function CancelSIPScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [selectedReason, setSelectedReason] = useState('');
  const [customReason, setCustomReason] = useState('');
  const [loading, setLoading] = useState(false);

  const finalReason = selectedReason === 'Others' ? customReason : selectedReason;

  const handleCancel = async () => {
    if (!selectedReason) {
      Alert.alert('Error', 'Please select a reason for cancellation');
      return;
    }
    if (selectedReason === 'Others' && !customReason.trim()) {
      Alert.alert('Error', 'Please specify the reason');
      return;
    }

    Alert.alert(
      'Cancel SIP',
      'Are you sure you want to cancel this SIP? This action cannot be undone.',
      [
        { text: 'Keep SIP', style: 'cancel' },
        {
          text: 'Yes, Cancel',
          style: 'destructive',
          onPress: async () => {
            setLoading(true);
            try {
              const res = await cancelSIPApi({ sipId: id, reason: finalReason });
              console.log('CANCEL SIP RESPONSE:', JSON.stringify(res.data, null, 2));
              Alert.alert('SIP Cancelled', 'Your SIP has been cancelled successfully', [
                { text: 'OK', onPress: () => router.replace('/(main)/sips') },
              ]);
            } catch (err: any) {
              console.error('CANCEL SIP ERROR:', JSON.stringify(err?.response?.data, null, 2));
              Alert.alert('Error', err?.response?.data?.Error || err?.response?.data?.message || 'Cancellation failed');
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
      <ScreenHeader title="Cancel SIP" />
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <Text style={styles.heading}>Why do you want to cancel this SIP?</Text>
        <Text style={styles.subheading}>Please select a reason</Text>

        {REASONS.map((r) => (
          <TouchableOpacity
            key={r}
            style={[styles.reasonRow, selectedReason === r && styles.reasonActive]}
            onPress={() => setSelectedReason(r)}
          >
            <View style={[styles.radio, selectedReason === r && styles.radioActive]} />
            <Text style={[styles.reasonText, selectedReason === r && styles.reasonTextActive]}>{r}</Text>
          </TouchableOpacity>
        ))}

        {selectedReason === 'Others' && (
          <Input
            label="Please specify *"
            placeholder="Enter your reason"
            value={customReason}
            onChangeText={setCustomReason}
          />
        )}

        <Button
          title="CANCEL SIP"
          onPress={handleCancel}
          loading={loading}
          style={styles.cancelBtn}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.white },
  container: { padding: 24 },
  heading: { fontSize: 16, fontWeight: '700', color: Colors.textPrimary, marginBottom: 4 },
  subheading: { fontSize: 13, color: Colors.textSecondary, marginBottom: 20 },
  reasonRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 14, paddingHorizontal: 14, borderRadius: 8, borderWidth: 1, borderColor: Colors.border, marginBottom: 8, gap: 10 },
  reasonActive: { borderColor: Colors.primary, backgroundColor: Colors.primary + '11' },
  radio: { width: 18, height: 18, borderRadius: 9, borderWidth: 2, borderColor: Colors.border },
  radioActive: { borderColor: Colors.primary, backgroundColor: Colors.primary },
  reasonText: { fontSize: 14, color: Colors.textPrimary },
  reasonTextActive: { fontWeight: '600', color: Colors.primary },
  cancelBtn: { marginTop: 24, backgroundColor: Colors.red, borderColor: Colors.red },
});
