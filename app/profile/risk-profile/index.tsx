import { useCallback, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, ActivityIndicator,
  TouchableOpacity, RefreshControl,
} from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import ScreenHeader from '../../../src/components/common/ScreenHeader';
import { Colors } from '../../../constants/Colors';
import { getRiskProfileListApi, getClientProfileInfoApi } from '../../../src/api/profile';
import { useAuthStore } from '../../../src/store/authStore';

const SCORE_RANGES = [
  { min: 20, max: 45, label: 'Conservative', color: '#27AE60' },
  { min: 46, max: 60, label: 'Mod. Conservative', color: '#2ECC71' },
  { min: 61, max: 75, label: 'Balanced', color: '#F1C40F' },
  { min: 76, max: 85, label: 'Mod. Balanced', color: '#E67E22' },
  { min: 86, max: 100, label: 'Aggressive', color: '#E74C3C' },
];

function colorForProfile(type: string): string {
  const t = type?.toLowerCase() ?? '';
  if (t.includes('aggressive')) return '#E74C3C';
  if (t.includes('mod') && t.includes('balance')) return '#E67E22';
  if (t.includes('balance')) return '#F1C40F';
  if (t.includes('mod') && t.includes('conserv')) return '#2ECC71';
  if (t.includes('conserv')) return '#27AE60';
  return Colors.primary;
}

function parseProfileList(data: any): any[] {
  console.log('[RISK LIST RAW]', JSON.stringify(data, null, 2));
  if (Array.isArray(data)) return data;
  if (data?.RiskProfiles) return data.RiskProfiles;
  if (data?.ClientRiskProfiles) return data.ClientRiskProfiles;
  if (data?.Data?.Model) return Array.isArray(data.Data.Model) ? data.Data.Model : [data.Data.Model];
  if (data?.data) return Array.isArray(data.data) ? data.data : [];
  if (data?.Data) return Array.isArray(data.Data) ? data.Data : [];
  return [];
}

export default function RiskProfileScreen() {
  const router = useRouter();
  const { user } = useAuthStore();

  const [profiles, setProfiles] = useState<any[]>([]);
  const [currentProfile, setCurrentProfile] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchData = useCallback(async () => {
    const clientId = user?.clientId || user?.userId || '';
    try {
      const [listRes, profileRes] = await Promise.allSettled([
        getRiskProfileListApi(clientId),
        getClientProfileInfoApi(clientId),
      ]);

      if (listRes.status === 'fulfilled') {
        setProfiles(parseProfileList(listRes.value.data));
      } else {
        console.log('[RISK LIST ERROR]', JSON.stringify((listRes as any).reason?.response?.data, null, 2));
      }

      if (profileRes.status === 'fulfilled') {
        const d = profileRes.value.data;
        const detail = d?.ClientProfileDetail || d?.Data?.Model || d;
        setCurrentProfile(detail?.RiskProfile || '');
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [user?.clientId]);

  useFocusEffect(useCallback(() => {
    setLoading(true);
    fetchData();
  }, [fetchData]));

  const onRefresh = () => { setRefreshing(true); fetchData(); };

  const formatDate = (val: any) => {
    if (!val) return null;
    try { return new Date(val).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }); }
    catch { return null; }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScreenHeader
        title="Risk Profile"
        rightElement={
          <TouchableOpacity
            style={styles.addBtn}
            onPress={() => router.push('/profile/risk-profile/questionnaire')}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Ionicons name="add" size={22} color={Colors.primary} />
          </TouchableOpacity>
        }
      />

      {loading ? (
        <View style={styles.center}><ActivityIndicator size="large" color={Colors.primary} /></View>
      ) : (
        <ScrollView
          contentContainerStyle={styles.container}
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />}
        >
          {/* Current profile banner */}
          {currentProfile ? (
            <View style={[styles.currentBanner, { backgroundColor: colorForProfile(currentProfile) }]}>
              <View style={{ flex: 1 }}>
                <Text style={styles.currentLabel}>CURRENT RISK PROFILE</Text>
                <Text style={styles.currentType}>{currentProfile}</Text>
              </View>
              <View style={styles.currentIconBox}>
                <Ionicons name="shield-checkmark" size={28} color={Colors.white} />
              </View>
            </View>
          ) : null}

          {/* Profile list */}
          {profiles.length > 0 ? (
            <>
              <Text style={styles.sectionTitle}>Assessment History</Text>
              {profiles.map((p: any, i: number) => {
                const riskType = p.RiskType || p.RiskProfile || p.ProfileType || p.riskType || `Profile ${i + 1}`;
                const score = p.Score || p.TotalScore;
                const createdDate = formatDate(p.CreatedDate || p.AssessedDate || p.addDate);
                const expiryDate = formatDate(p.ExpiryDate || p.ExpireDate);
                const isActive = p.IsActive || p.isActive || p.Status === 'Active' || p.status === 'Active';
                const pid = p.Id || p.RiskProfileId || p.id || String(i);
                const color = colorForProfile(riskType);

                return (
                  <TouchableOpacity
                    key={i}
                    style={styles.profileCard}
                    activeOpacity={0.85}
                    onPress={() => router.push({ pathname: '/profile/risk-profile/[id]', params: { id: pid, type: riskType, score: score ?? '', created: createdDate ?? '', expiry: expiryDate ?? '' } })}
                  >
                    <View style={[styles.profileCardLeft, { backgroundColor: color + '18' }]}>
                      <Ionicons name="analytics" size={24} color={color} />
                    </View>
                    <View style={styles.profileCardBody}>
                      <View style={styles.profileCardTop}>
                        <Text style={styles.profileCardType}>{riskType}</Text>
                        {isActive && (
                          <View style={styles.activePill}>
                            <Text style={styles.activePillText}>Approved</Text>
                          </View>
                        )}
                      </View>
                      {score != null && (
                        <Text style={[styles.profileCardScore, { color }]}>Score: {score}</Text>
                      )}
                      <View style={styles.profileCardDates}>
                        {createdDate && (
                          <View style={styles.dateRow}>
                            <Ionicons name="calendar-outline" size={11} color={Colors.textTertiary} />
                            <Text style={styles.dateText}>Created: {createdDate}</Text>
                          </View>
                        )}
                        {expiryDate && (
                          <View style={styles.dateRow}>
                            <Ionicons name="time-outline" size={11} color={Colors.textTertiary} />
                            <Text style={styles.dateText}>Expiry: {expiryDate}</Text>
                          </View>
                        )}
                      </View>
                    </View>
                    <Ionicons name="eye-outline" size={20} color={Colors.textTertiary} />
                  </TouchableOpacity>
                );
              })}
            </>
          ) : (
            <View style={styles.emptyCard}>
              <Ionicons name="analytics-outline" size={48} color={Colors.textTertiary} />
              <Text style={styles.emptyTitle}>No Assessments Yet</Text>
              <Text style={styles.emptySub}>Take a risk assessment to get your personalized investment profile</Text>
              <TouchableOpacity
                style={styles.startBtn}
                onPress={() => router.push('/profile/risk-profile/questionnaire')}
                activeOpacity={0.85}
              >
                <Ionicons name="document-text-outline" size={18} color={Colors.white} />
                <Text style={styles.startBtnText}>Take Assessment</Text>
              </TouchableOpacity>
            </View>
          )}

          {/* Score reference table */}
          <View style={styles.tableCard}>
            <Text style={styles.tableTitle}>Score Reference</Text>
            {SCORE_RANGES.map((r) => {
              const isCurrentRange = currentProfile && colorForProfile(currentProfile) === r.color;
              return (
                <View key={r.label} style={[styles.tableRow, isCurrentRange && styles.tableRowActive]}>
                  <View style={[styles.tableDot, { backgroundColor: r.color }]} />
                  <Text style={styles.tableRange}>{r.min} – {r.max}</Text>
                  <Text style={[styles.tableLabel, isCurrentRange && { color: r.color, fontWeight: '700' }]}>{r.label}</Text>
                  {isCurrentRange && <Ionicons name="checkmark-circle" size={16} color={r.color} />}
                </View>
              );
            })}
          </View>

          {/* New assessment CTA */}
          <TouchableOpacity
            style={styles.assessBtn}
            onPress={() => router.push('/profile/risk-profile/questionnaire')}
            activeOpacity={0.85}
          >
            <Ionicons name="add-circle-outline" size={20} color={Colors.white} />
            <Text style={styles.assessBtnText}>
              {profiles.length > 0 ? 'Take New Assessment' : 'Take Assessment'}
            </Text>
            <Ionicons name="arrow-forward" size={18} color={Colors.white} />
          </TouchableOpacity>
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  container: { padding: 16, paddingBottom: 32 },
  addBtn: { padding: 4 },

  currentBanner: { borderRadius: 16, padding: 20, flexDirection: 'row', alignItems: 'center', marginBottom: 20 },
  currentLabel: { fontSize: 11, color: 'rgba(255,255,255,0.7)', letterSpacing: 0.8, marginBottom: 4 },
  currentType: { fontSize: 24, fontWeight: '800', color: Colors.white, textTransform: 'capitalize' },
  currentIconBox: { width: 52, height: 52, borderRadius: 26, backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center', marginLeft: 12 },

  sectionTitle: { fontSize: 12, fontWeight: '700', color: Colors.textTertiary, textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 10 },

  profileCard: { backgroundColor: Colors.white, borderRadius: 14, padding: 16, flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 10 },
  profileCardLeft: { width: 48, height: 48, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  profileCardBody: { flex: 1, gap: 4 },
  profileCardTop: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  profileCardType: { fontSize: 15, fontWeight: '700', color: Colors.textPrimary, textTransform: 'capitalize', flex: 1 },
  profileCardScore: { fontSize: 13, fontWeight: '600' },
  profileCardDates: { gap: 2, marginTop: 2 },
  dateRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  dateText: { fontSize: 11, color: Colors.textTertiary },
  activePill: { backgroundColor: '#E8F8EE', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 8 },
  activePillText: { fontSize: 11, fontWeight: '700', color: '#27AE60' },

  emptyCard: { backgroundColor: Colors.white, borderRadius: 16, padding: 36, alignItems: 'center', gap: 10, marginBottom: 16 },
  emptyTitle: { fontSize: 16, fontWeight: '700', color: Colors.textPrimary },
  emptySub: { fontSize: 13, color: Colors.textSecondary, textAlign: 'center', lineHeight: 20 },
  startBtn: { backgroundColor: Colors.primary, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 20, paddingVertical: 12, borderRadius: 12, marginTop: 6 },
  startBtnText: { fontSize: 14, fontWeight: '700', color: Colors.white },

  tableCard: { backgroundColor: Colors.white, borderRadius: 14, padding: 18, marginBottom: 14, marginTop: 6 },
  tableTitle: { fontSize: 12, fontWeight: '700', color: Colors.textTertiary, textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 14 },
  tableRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: Colors.divider },
  tableRowActive: { backgroundColor: '#F8F9FF', borderRadius: 8, paddingHorizontal: 6, marginHorizontal: -6 },
  tableDot: { width: 10, height: 10, borderRadius: 5 },
  tableRange: { width: 60, fontSize: 13, color: Colors.textSecondary },
  tableLabel: { flex: 1, fontSize: 13, color: Colors.textPrimary },

  assessBtn: { backgroundColor: Colors.primary, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, padding: 16, borderRadius: 14 },
  assessBtnText: { fontSize: 15, fontWeight: '700', color: Colors.white, flex: 1, textAlign: 'center' },
});
