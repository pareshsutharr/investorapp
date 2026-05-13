import { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import ScreenHeader from '../../src/components/common/ScreenHeader';
import { Colors } from '../../constants/Colors';
import { getClientProfileInfoApi } from '../../src/api/profile';
import { useAuthStore } from '../../src/store/authStore';

function InfoRow({ label, value }: { label: string; value?: string | null }) {
  return (
    <View style={styles.row}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value || '—'}</Text>
    </View>
  );
}

export default function ContactInfoScreen() {
  const { user } = useAuthStore();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const clientId = user?.clientId || user?.userId || '';
    getClientProfileInfoApi(clientId)
      .then((res) => {
        console.log('CONTACT INFO:', JSON.stringify(res.data, null, 2));
        setData(res.data?.ClientProfileDetail || res.data?.Data?.Model || res.data);
      })
      .catch((err) => {
        console.error('CONTACT INFO ERROR:', JSON.stringify(err?.response?.data, null, 2));
      })
      .finally(() => setLoading(false));
  }, [user?.clientId]);

  return (
    <SafeAreaView style={styles.safe}>
      <ScreenHeader title="Contact Information" />
      {loading ? (
        <View style={styles.center}><ActivityIndicator size="large" color={Colors.primary} /></View>
      ) : (
        <ScrollView contentContainerStyle={styles.container}>
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Contact Details</Text>
            <InfoRow label="Primary Mobile" value={data?.PrimaryMobileNo} />
            <InfoRow label="Email ID" value={data?.PrimaryEmailId} />
            <InfoRow label="Alternate Mobile" value={data?.SecondaryMobileNo} />
            <InfoRow label="Alternate Email" value={data?.SecondaryEmailId} />
            <InfoRow label="CA Email" value={data?.CAEmailId} />
            <InfoRow label="Accounts Email" value={data?.AccountsEmailId} />
            <InfoRow label="Emergency No." value={data?.EmergencyMobileNo} />
          </View>

          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Primary Address</Text>
            <Text style={styles.addressText}>{data?.PrimaryAddress || '—'}</Text>
          </View>

          {!!data?.CommunicationAddress && (
            <View style={styles.card}>
              <Text style={styles.sectionTitle}>Communication Address</Text>
              <Text style={styles.addressText}>{data.CommunicationAddress}</Text>
            </View>
          )}

          {!!data?.OfficeAddress && (
            <View style={styles.card}>
              <Text style={styles.sectionTitle}>Office Address</Text>
              <Text style={styles.addressText}>{data.OfficeAddress}</Text>
            </View>
          )}

          {!!data?.NriAddress && (
            <View style={styles.card}>
              <Text style={styles.sectionTitle}>NRI Address</Text>
              <Text style={styles.addressText}>{data.NriAddress}</Text>
            </View>
          )}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  container: { padding: 16 },
  card: { backgroundColor: Colors.white, borderRadius: 10, padding: 16, marginBottom: 16 },
  sectionTitle: { fontSize: 13, fontWeight: '700', color: Colors.primary, marginBottom: 14, textTransform: 'uppercase', letterSpacing: 0.5 },
  row: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 9, borderBottomWidth: 1, borderBottomColor: Colors.divider },
  label: { fontSize: 13, color: Colors.textSecondary, flex: 1 },
  value: { fontSize: 13, fontWeight: '600', color: Colors.textPrimary, flex: 1, textAlign: 'right' },
  addressText: { fontSize: 13, color: Colors.textPrimary, lineHeight: 20 },
});
