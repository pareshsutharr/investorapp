import { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import ScreenHeader from '../../src/components/common/ScreenHeader';
import { Colors } from '../../constants/Colors';
import { getClientProfileInfoApi, getClientTradingDetailApi } from '../../src/api/profile';
import { useAuthStore } from '../../src/store/authStore';

function InfoRow({ label, value }: { label: string; value?: string | null }) {
  if (!value) return null;
  return (
    <View style={styles.row}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value}</Text>
    </View>
  );
}

function StatusBadge({ active }: { active?: boolean | null }) {
  const color = active ? Colors.green : Colors.red;
  const label = active ? 'Active' : 'Inactive';
  return (
    <View style={[styles.statusBadge, { backgroundColor: color + '22' }]}>
      <Text style={[styles.statusText, { color }]}>{label}</Text>
    </View>
  );
}

function formatDate(dateStr?: string | null) {
  if (!dateStr) return undefined;
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

export default function InvestmentAccountScreen() {
  const { user } = useAuthStore();
  const [profile, setProfile] = useState<any>(null);
  const [trading, setTrading] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const clientId = user?.clientId || user?.userId || '';

    // Fetch both in parallel
    Promise.allSettled([
      getClientProfileInfoApi(clientId),
      getClientTradingDetailApi(clientId),
    ]).then(([profileRes, tradingRes]) => {
      if (profileRes.status === 'fulfilled') {
        const d = profileRes.value.data;
        console.log('INVESTMENT (profile):', JSON.stringify(d, null, 2));
        setProfile(d?.ClientProfileDetail || d?.Data?.Model || d);
      }
      if (tradingRes.status === 'fulfilled') {
        const d = tradingRes.value.data;
        console.log('INVESTMENT (trading):', JSON.stringify(d, null, 2));
        setTrading(d?.ClientProfileDetail || d?.Data?.Model || d?.data || d);
      }
    }).finally(() => setLoading(false));
  }, [user?.clientId]);

  return (
    <SafeAreaView style={styles.safe}>
      <ScreenHeader title="Investment Account" />
      {loading ? (
        <View style={styles.center}><ActivityIndicator size="large" color={Colors.primary} /></View>
      ) : !profile && !trading ? (
        <View style={styles.center}>
          <Text style={styles.emptyText}>No account data found</Text>
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.container}>
          {/* Account Header */}
          <View style={styles.heroCard}>
            <View style={styles.heroRow}>
              <View>
                <Text style={styles.heroName}>{profile?.ClientName || user?.name || '—'}</Text>
                <Text style={styles.heroCode}>{profile?.ClientMasterCode || profile?.UserName || ''}</Text>
              </View>
              <StatusBadge active={profile?.IsActive} />
            </View>
            <View style={styles.heroDivider} />
            <View style={styles.heroStats}>
              <View style={styles.heroStat}>
                <Ionicons name="shield-checkmark-outline" size={16} color={Colors.white + 'cc'} />
                <Text style={styles.heroStatText}>{profile?.RiskProfile || '—'}</Text>
              </View>
              <View style={styles.heroStat}>
                <Ionicons name="calendar-outline" size={16} color={Colors.white + 'cc'} />
                <Text style={styles.heroStatText}>{formatDate(profile?.ActivationDate) || '—'}</Text>
              </View>
            </View>
          </View>

          {/* Account Details */}
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Account Details</Text>
            <InfoRow label="Client Code" value={profile?.ClientMasterCode} />
            <InfoRow label="Username" value={profile?.UserName} />
            <InfoRow label="Last Client Code" value={profile?.LastClientCode} />
            <InfoRow label="PAN Number" value={profile?.PanNo} />
            <InfoRow label="Activation Date" value={formatDate(profile?.ActivationDate)} />
          </View>

          {/* Trading Permissions */}
          {profile && (
            <View style={styles.card}>
              <Text style={styles.sectionTitle}>Trading Permissions</Text>
              <View style={styles.permissionRow}>
                <Text style={styles.permLabel}>Trade Allowed</Text>
                <View style={[styles.pill, { backgroundColor: profile.IsTradeAllow ? Colors.green + '22' : Colors.red + '22' }]}>
                  <Text style={[styles.pillText, { color: profile.IsTradeAllow ? Colors.green : Colors.red }]}>
                    {profile.IsTradeAllow ? 'Yes' : 'No'}
                  </Text>
                </View>
              </View>
              <View style={styles.permissionRow}>
                <Text style={styles.permLabel}>Redemption Allowed</Text>
                <View style={[styles.pill, { backgroundColor: profile.IsRedemptionAllow ? Colors.green + '22' : Colors.red + '22' }]}>
                  <Text style={[styles.pillText, { color: profile.IsRedemptionAllow ? Colors.green : Colors.red }]}>
                    {profile.IsRedemptionAllow ? 'Yes' : 'No'}
                  </Text>
                </View>
              </View>
            </View>
          )}

          {/* Trading Detail data if separate endpoint returned different structure */}
          {trading && trading !== profile && (
            <View style={styles.card}>
              <Text style={styles.sectionTitle}>Trading Account</Text>
              <InfoRow label="CLIENTCODE" value={trading?.CLIENTCODE} />
              <InfoRow label="Trade Code" value={trading?.TradeCode} />
              <InfoRow label="Exchange" value={
                trading?.Exchange === 1 ? 'BSE' : trading?.Exchange === 2 ? 'NSE' : trading?.Exchange ? String(trading.Exchange) : undefined
              } />
              <InfoRow label="KYC Status" value={trading?.KycStatus || trading?.KYCStatus} />
              <InfoRow label="Holding Type" value={trading?.Holding} />
            </View>
          )}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  emptyText: { fontSize: 14, color: Colors.textSecondary },
  container: { padding: 16 },
  heroCard: { backgroundColor: Colors.primary, borderRadius: 16, padding: 20, marginBottom: 16 },
  heroRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  heroName: { fontSize: 18, fontWeight: '700', color: Colors.white },
  heroCode: { fontSize: 13, color: Colors.white + 'bb', marginTop: 2 },
  heroDivider: { height: 1, backgroundColor: Colors.white + '33', marginVertical: 14 },
  heroStats: { flexDirection: 'row', gap: 20 },
  heroStat: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  heroStatText: { fontSize: 13, color: Colors.white + 'cc' },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  statusText: { fontSize: 12, fontWeight: '700' },
  card: { backgroundColor: Colors.white, borderRadius: 10, padding: 16, marginBottom: 16 },
  sectionTitle: { fontSize: 13, fontWeight: '700', color: Colors.primary, marginBottom: 14, textTransform: 'uppercase', letterSpacing: 0.5 },
  row: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 9, borderBottomWidth: 1, borderBottomColor: Colors.divider },
  label: { fontSize: 13, color: Colors.textSecondary, flex: 1 },
  value: { fontSize: 13, fontWeight: '600', color: Colors.textPrimary, flex: 1, textAlign: 'right' },
  permissionRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: Colors.divider },
  permLabel: { fontSize: 13, color: Colors.textSecondary },
  pill: { paddingHorizontal: 12, paddingVertical: 4, borderRadius: 20 },
  pillText: { fontSize: 12, fontWeight: '700' },
});
