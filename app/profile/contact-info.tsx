import { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import ScreenHeader from '../../src/components/common/ScreenHeader';
import { Colors } from '../../constants/Colors';
import { getClientProfileInfoApi, unwrapApiData } from '../../src/api/profile';
import { useAuthStore } from '../../src/store/authStore';
import { useAppColors } from '../../src/theme/appTheme';

function InfoRow({ label, value }: { label: string; value?: string | null }) {
  const colors = useAppColors();

  return (
    <View style={[styles.row, { borderBottomColor: colors.divider }]}>
      <Text style={[styles.label, { color: colors.textSecondary }]}>{label}</Text>
      <Text style={styles.value}>{value || '—'}</Text>
    </View>
  );
}

export default function ContactInfoScreen() {
  const { user } = useAuthStore();
  const colors = useAppColors();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const clientId = user?.clientId || user?.userId || '';
    getClientProfileInfoApi(clientId)
      .then((res) => {
        console.log('CONTACT INFO:', JSON.stringify(res.data, null, 2));
        setData(unwrapApiData(res.data));
      })
      .catch((err) => {
        console.error('CONTACT INFO ERROR:', JSON.stringify(err?.response?.data, null, 2));
        setData({ PrimaryEmailId: user?.email || '', _fallback: true });
      })
      .finally(() => setLoading(false));
  }, [user?.clientId, user?.email, user?.userId]);

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      <ScreenHeader title="Contact Information" />
      {loading ? (
        <View style={styles.center}><ActivityIndicator size="large" color={colors.green} /></View>
      ) : (
        <ScrollView contentContainerStyle={styles.container}>
          <View style={[styles.card, { backgroundColor: colors.white }]}>
            <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Contact Details</Text>
            <InfoRow label="Primary Mobile" value={data?.PrimaryMobileNo} />
            <InfoRow label="Email ID" value={data?.PrimaryEmailId} />
            <InfoRow label="Alternate Mobile" value={data?.SecondaryMobileNo} />
            <InfoRow label="Alternate Email" value={data?.SecondaryEmailId} />
            <InfoRow label="CA Email" value={data?.CAEmailId} />
            <InfoRow label="Accounts Email" value={data?.AccountsEmailId} />
            <InfoRow label="Emergency No." value={data?.EmergencyMobileNo} />
          </View>

          <View style={[styles.card, { backgroundColor: colors.white }]}>
            <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Primary Address</Text>
            <Text style={styles.addressText}>{data?.PrimaryAddress || '—'}</Text>
          </View>

          {!!data?.CommunicationAddress && (
            <View style={[styles.card, { backgroundColor: colors.white }]}>
              <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Communication Address</Text>
              <Text style={[styles.addressText, { color: colors.textPrimary }]}>{data.CommunicationAddress}</Text>
            </View>
          )}

          {!!data?.OfficeAddress && (
            <View style={[styles.card, { backgroundColor: colors.white }]}>
              <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Office Address</Text>
              <Text style={[styles.addressText, { color: colors.textPrimary }]}>{data.OfficeAddress}</Text>
            </View>
          )}

          {!!data?.NriAddress && (
            <View style={[styles.card, { backgroundColor: colors.white }]}>
              <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>NRI Address</Text>
              <Text style={[styles.addressText, { color: colors.textPrimary }]}>{data.NriAddress}</Text>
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
