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

function formatDate(dateStr?: string | null) {
  if (!dateStr) return null;
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

const DEMO: Record<string, string> = {
  ClientName: '', PanNo: '', Dob: '', Gender: '', BloodGroup: '',
  ClientMasterCode: '', RiskProfile: '', ActivationDate: '',
  PrimaryMobileNo: '', PrimaryEmailId: '', SecondaryMobileNo: '',
  SecondaryEmailId: '', EmergencyMobileNo: '', PrimaryAddress: '',
};

export default function PersonalInfoScreen() {
  const { user } = useAuthStore();
  const colors = useAppColors();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const clientId = user?.clientId || user?.userId || '';
    getClientProfileInfoApi(clientId)
      .then((res) => {
        console.log('PERSONAL INFO:', JSON.stringify(res.data, null, 2));
        setData(unwrapApiData(res.data));
      })
      .catch((err) => {
        console.error('PERSONAL INFO ERROR:', JSON.stringify(err?.response?.data, null, 2));
        setData(DEMO);
      })
      .finally(() => setLoading(false));
  }, [user?.clientId, user?.userId]);

  const name = data?.ClientName || user?.name || '—';
  const initials = name === '—' ? (user?.initials || 'U') : name.split(' ').map((w: string) => w[0] || '').join('').toUpperCase().slice(0, 2);
  const gender = data?.Gender === 'M' ? 'Male' : data?.Gender === 'F' ? 'Female' : (data?.Gender || null);

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      <ScreenHeader title="Personal Information" />
      {loading ? (
        <View style={styles.center}><ActivityIndicator size="large" color={colors.green} /></View>
      ) : (
        <ScrollView contentContainerStyle={styles.container}>
          <View style={styles.avatarWrapper}>
            <View style={[styles.avatar, { backgroundColor: colors.primary }]}>
              <Text style={styles.avatarText}>{initials}</Text>
            </View>
            <Text style={[styles.name, { color: colors.textPrimary }]}>{name}</Text>
            {data?.UserName ? <Text style={[styles.subName, { color: colors.textSecondary }]}>{data.UserName}</Text> : null}
          </View>

          <View style={[styles.card, { backgroundColor: colors.white }]}>
            <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Basic Details</Text>
            <InfoRow label="Full Name" value={data?.ClientName || user?.name} />
            <InfoRow label="Family Name" value={data?.FamliyName} />
            <InfoRow label="PAN Number" value={data?.PanNo} />
            <InfoRow label="Date of Birth" value={formatDate(data?.Dob)} />
            <InfoRow label="Gender" value={gender} />
            <InfoRow label="Blood Group" value={data?.BloodGroup} />
            <InfoRow label="Client Code" value={data?.ClientMasterCode || user?.clientCode} />
            <InfoRow label="Risk Profile" value={data?.RiskProfile} />
            <InfoRow label="Activation Date" value={formatDate(data?.ActivationDate)} />
          </View>

          <View style={[styles.card, { backgroundColor: colors.white }]}>
            <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Contact Details</Text>
            <InfoRow label="Mobile" value={data?.PrimaryMobileNo} />
            <InfoRow label="Email" value={data?.PrimaryEmailId || user?.email} />
            <InfoRow label="Alt Mobile" value={data?.SecondaryMobileNo} />
            <InfoRow label="Alt Email" value={data?.SecondaryEmailId} />
            <InfoRow label="Emergency No." value={data?.EmergencyMobileNo} />
          </View>

          <View style={[styles.card, { backgroundColor: colors.white }]}>
            <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Address</Text>
            <InfoRow label="Primary" value={data?.PrimaryAddress} />
            {data?.CommunicationAddress ? <InfoRow label="Communication" value={data.CommunicationAddress} /> : null}
            {data?.OfficeAddress ? <InfoRow label="Office" value={data.OfficeAddress} /> : null}
          </View>

          {(data?.PassportNo || data?.DrivingLicense || data?.GST) ? (
            <View style={[styles.card, { backgroundColor: colors.white }]}>
              <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Other Details</Text>
              <InfoRow label="Passport No." value={data?.PassportNo} />
              <InfoRow label="Driving License" value={data?.DrivingLicense} />
              <InfoRow label="GST" value={data?.GST} />
            </View>
          ) : null}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  container: { padding: 16 },
  avatarWrapper: { alignItems: 'center', marginBottom: 16 },
  avatar: { width: 80, height: 80, borderRadius: 40, backgroundColor: Colors.primary, alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
  avatarText: { fontSize: 28, fontWeight: '700', color: Colors.white },
  name: { fontSize: 16, fontWeight: '700', color: Colors.textPrimary },
  subName: { fontSize: 12, color: Colors.textSecondary, marginTop: 2 },
  card: { backgroundColor: Colors.white, borderRadius: 10, padding: 16, marginBottom: 16 },
  sectionTitle: { fontSize: 13, fontWeight: '700', color: Colors.primary, marginBottom: 14, textTransform: 'uppercase', letterSpacing: 0.5 },
  row: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 9, borderBottomWidth: 1, borderBottomColor: Colors.divider },
  label: { fontSize: 13, color: Colors.textSecondary, flex: 1 },
  value: { fontSize: 13, fontWeight: '600', color: Colors.textPrimary, flex: 1, textAlign: 'right' },
});
