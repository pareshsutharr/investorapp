import { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import ScreenHeader from '../../../src/components/common/ScreenHeader';
import Button from '../../../src/components/common/Button';
import { Colors } from '../../../constants/Colors';
import { getMandateListApi } from '../../../src/api/profile';

export default function MandateListScreen() {
  const router = useRouter();
  const [mandates, setMandates] = useState<any[]>([]);

  useEffect(() => {
    getMandateListApi()
      .then((res) => setMandates(res.data?.data || DEMO_MANDATES))
      .catch(() => setMandates(DEMO_MANDATES));
  }, []);

  return (
    <SafeAreaView style={styles.safe}>
      <ScreenHeader title="Mandate" />
      <View style={styles.iconCircle}><Text style={styles.icon}>👤</Text></View>

      <View style={styles.addRow}>
        <Button title="Add Mandate" onPress={() => router.push('/profile/mandate/add')} style={styles.addBtn} />
      </View>

      <ScrollView contentContainerStyle={styles.list}>
        {mandates.map((m, i) => (
          <View key={i} style={styles.card}>
            <View style={styles.cardHeader}>
              <Text style={styles.bankName}>{m.bank}</Text>
              <View style={styles.statusRow}>
                <Text style={styles.statusLabel}>Status: </Text>
                <Text style={[styles.statusValue, m.status === 'In-progress' ? styles.orange : styles.green]}>{m.status}</Text>
                <TouchableOpacity style={{ marginLeft: 8 }}>
                  <Ionicons name="refresh-outline" size={16} color={Colors.textTertiary} />
                </TouchableOpacity>
              </View>
            </View>
            <View style={styles.cardRow}>
              <View><Text style={styles.fieldLabel}>Amount</Text><Text style={styles.fieldValue}>₹{m.amount?.toLocaleString('en-IN')}</Text></View>
              <View><Text style={styles.fieldLabel}>UMRN No.</Text><Text style={styles.fieldValue}>{m.umrn || '00000'}</Text></View>
            </View>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const DEMO_MANDATES = [
  { bank: 'HDFC Bank', status: 'In-progress', amount: 1000, umrn: '00000' },
  { bank: 'HDFC Bank', status: 'In-progress', amount: 1000, umrn: '00000' },
  { bank: 'HDFC Bank', status: 'In-progress', amount: 10000, umrn: '00000' },
  { bank: 'HDFC Bank', status: 'In-progress', amount: 500, umrn: '00000' },
];

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.white },
  iconCircle: { width: 80, height: 80, borderRadius: 40, backgroundColor: Colors.background, alignSelf: 'center', alignItems: 'center', justifyContent: 'center', marginVertical: 16 },
  icon: { fontSize: 32 },
  addRow: { alignItems: 'flex-end', paddingHorizontal: 16, marginBottom: 12 },
  addBtn: { width: 140, height: 40 },
  list: { paddingHorizontal: 16, paddingBottom: 24 },
  card: { borderWidth: 1, borderColor: Colors.border, borderRadius: 8, padding: 16, marginBottom: 12 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  bankName: { fontSize: 15, fontWeight: '700', color: Colors.textPrimary },
  statusRow: { flexDirection: 'row', alignItems: 'center' },
  statusLabel: { fontSize: 12, color: Colors.textSecondary },
  statusValue: { fontSize: 12, fontWeight: '600' },
  orange: { color: Colors.orange },
  green: { color: Colors.green },
  cardRow: { flexDirection: 'row', justifyContent: 'space-between' },
  fieldLabel: { fontSize: 12, color: Colors.textSecondary, marginBottom: 2 },
  fieldValue: { fontSize: 14, fontWeight: '600', color: Colors.textPrimary },
});
