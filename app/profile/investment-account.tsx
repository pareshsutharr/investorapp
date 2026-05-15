import { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import ScreenHeader from '../../src/components/common/ScreenHeader';
import { useAppColors, AppColors } from '../../src/theme/appTheme';
import { getClientProfileInfoApi, getClientTradingDetailApi, unwrapApiData } from '../../src/api/profile';
import { useAuthStore } from '../../src/store/authStore';

function InfoRow({ label, value }: { label: string; value?: string | null }) {
  const colors = useAppColors();
  if (!value) return null;
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 9, borderBottomWidth: 1, borderBottomColor: colors.divider }}>
      <Text style={{ fontSize: 13, color: colors.textSecondary, flex: 1 }}>{label}</Text>
      <Text style={{ fontSize: 13, fontWeight: '600', color: colors.textPrimary, flex: 1, textAlign: 'right' }}>{value}</Text>
    </View>
  );
}

function StatusBadge({ active }: { active?: boolean | null }) {
  const colors = useAppColors();
  const color = active ? colors.green : colors.red;
  const label = active ? 'Active' : 'Inactive';
  return (
    <View style={{ paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20, backgroundColor: color + '22' }}>
      <Text style={{ fontSize: 12, fontWeight: '700', color }}>{label}</Text>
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
  const colors = useAppColors();
  const styles = makeStyles(colors);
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
        setProfile(unwrapApiData(d));
      } else {
        setProfile({
          ClientName: user?.name || '',
          ClientMasterCode: user?.clientCode || user?.userName || '',
          UserName: user?.userName || '',
        });
      }
      if (tradingRes.status === 'fulfilled') {
        const d = tradingRes.value.data;
        console.log('INVESTMENT (trading):', JSON.stringify(d, null, 2));
        const tradingData = unwrapApiData(d);
        setTrading(Array.isArray(tradingData) ? tradingData[0] : tradingData);
      }
    }).finally(() => setLoading(false));
  }, [user?.clientCode, user?.clientId, user?.name, user?.userId, user?.userName]);

  return (
    <SafeAreaView style={styles.safe}>
      <ScreenHeader title="Investment Account" />
      {loading ? (
        <View style={styles.center}><ActivityIndicator size="large" color={colors.primary} /></View>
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
                <Ionicons name="shield-checkmark-outline" size={16} color={colors.white + 'cc'} />
                <Text style={styles.heroStatText}>{profile?.RiskProfile || '—'}</Text>
              </View>
              <View style={styles.heroStat}>
                <Ionicons name="calendar-outline" size={16} color={colors.white + 'cc'} />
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
                <View style={[styles.pill, { backgroundColor: profile.IsTradeAllow ? colors.green + '22' : colors.red + '22' }]}>
                  <Text style={[styles.pillText, { color: profile.IsTradeAllow ? colors.green : colors.red }]}>
                    {profile.IsTradeAllow ? 'Yes' : 'No'}
                  </Text>
                </View>
              </View>
              <View style={styles.permissionRow}>
                <Text style={styles.permLabel}>Redemption Allowed</Text>
                <View style={[styles.pill, { backgroundColor: profile.IsRedemptionAllow ? colors.green + '22' : colors.red + '22' }]}>
                  <Text style={[styles.pillText, { color: profile.IsRedemptionAllow ? colors.green : colors.red }]}>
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

function makeStyles(colors: AppColors) {
  return StyleSheet.create({
    safe: { flex: 1, backgroundColor: colors.background },
    center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
    emptyText: { fontSize: 14, color: colors.textSecondary },
    container: { padding: 16 },
    heroCard: { backgroundColor: colors.primary, borderRadius: 16, padding: 20, marginBottom: 16 },
    heroRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
    heroName: { fontSize: 18, fontWeight: '700', color: '#FFFFFF' },
    heroCode: { fontSize: 13, color: '#FFFFFFbb', marginTop: 2 },
    heroDivider: { height: 1, backgroundColor: '#FFFFFF33', marginVertical: 14 },
    heroStats: { flexDirection: 'row', gap: 20 },
    heroStat: { flexDirection: 'row', alignItems: 'center', gap: 6 },
    heroStatText: { fontSize: 13, color: '#FFFFFFcc' },
    card: { backgroundColor: colors.white, borderRadius: 10, padding: 16, marginBottom: 16 },
    sectionTitle: { fontSize: 13, fontWeight: '700', color: colors.primary, marginBottom: 14, textTransform: 'uppercase', letterSpacing: 0.5 },
    permissionRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: colors.divider },
    permLabel: { fontSize: 13, color: colors.textSecondary },
    pill: { paddingHorizontal: 12, paddingVertical: 4, borderRadius: 20 },
    pillText: { fontSize: 12, fontWeight: '700' },
  });
}
