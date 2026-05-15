import { useCallback, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, ActivityIndicator,
  TouchableOpacity, RefreshControl, Alert,
} from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import ScreenHeader from '../../../src/components/common/ScreenHeader';
import { useAppColors, AppColors } from '../../../src/theme/appTheme';
import { getRiskProfileListApi, retriggerRiskProfileEmailApi } from '../../../src/api/profile';
import { useAuthStore } from '../../../src/store/authStore';
import { getEffectiveClientId, getEffectiveSiteMemberId, hasStaleClientId } from '../../../src/utils/client';

function parseProfileList(data: any): any[] {
  if (Array.isArray(data?.Items)) return data.Items;
  if (Array.isArray(data?.Model)) return data.Model;
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.Data?.Items)) return data.Data.Items;
  if (Array.isArray(data?.Data?.Model)) return data.Data.Model;
  if (Array.isArray(data?.Data)) return data.Data;
  if (Array.isArray(data?.data)) return data.data;
  return [];
}

function formatDateTime(val: any): string | null {
  if (!val) return null;
  try {
    const d = new Date(val);
    if (isNaN(d.getTime())) return String(val);
    const dd = String(d.getDate()).padStart(2, '0');
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const yyyy = d.getFullYear();
    let h = d.getHours();
    const min = String(d.getMinutes()).padStart(2, '0');
    const ampm = h >= 12 ? 'PM' : 'AM';
    h = h % 12 || 12;
    return `${dd}-${mm}-${yyyy} ${String(h).padStart(2, '0')}:${min} ${ampm}`;
  } catch { return null; }
}

export default function RiskProfileScreen() {
  const router = useRouter();
  const colors = useAppColors();
  const styles = makeStyles(colors);
  const { user } = useAuthStore();

  const [profiles, setProfiles] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [retriggeringId, setRetriggeringId] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    const clientId = getEffectiveClientId(user);
    console.log('[RISK PROFILE] fetching with clientId:', clientId);
    if (!clientId || hasStaleClientId(user)) {
      console.log('[RISK PROFILE] stale auth user; please login again', JSON.stringify(user, null, 2));
      setProfiles([]);
      setLoading(false);
      setRefreshing(false);
      return;
    }
    try {
      const res = await getRiskProfileListApi(clientId);
      console.log('[RISK LIST RAW]', JSON.stringify(res.data, null, 2));
      setProfiles(parseProfileList(res.data));
    } catch (err: any) {
      console.log('[RISK LIST ERROR]', err?.response?.status, JSON.stringify(err?.response?.data ?? err?.message, null, 2));
      setProfiles([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [user]);

  useFocusEffect(useCallback(() => {
    setLoading(true);
    fetchData();
  }, [fetchData]));

  const onRefresh = () => { setRefreshing(true); fetchData(); };

  const handleRetrigger = async (pid: string, riskName: string) => {
    const clientId = getEffectiveClientId(user);
    if (!clientId || hasStaleClientId(user)) {
      Alert.alert('Session expired', 'Please log out and log in again before continuing.');
      return;
    }
    setRetriggeringId(pid);
    try {
      const res = await retriggerRiskProfileEmailApi(pid, clientId, riskName, getEffectiveSiteMemberId(user));
      const body = res.data;
      console.log('[RETRIGGER EMAIL]', JSON.stringify(body, null, 2));
      const emailSent = body?.IsEmailSent === true || body?.isEmailSent === true;
      const isSuccess = emailSent || body?.Success === true || body?.isSuccess === true || body?.IsSuccess === true;
      if (isSuccess) {
        Alert.alert('Email Sent', body?.Message || 'Confirmation email has been resent successfully.');
      } else {
        const msg = body?.Message || body?.Error || body?.error || body?.message || 'Request sent.';
        Alert.alert('Info', String(msg));
      }
    } catch (err: any) {
      console.log('[RETRIGGER ERROR]', err?.response?.status, JSON.stringify(err?.response?.data ?? err?.message, null, 2));
      Alert.alert('Error', 'Failed to resend email. Please try again.');
    } finally {
      setRetriggeringId(null);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScreenHeader title="Risk Profile" />

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={styles.container}
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
        >
          {/* Decorative icon header */}
          <View style={styles.iconHeader}>
            <View style={styles.iconCircle}>
              <Ionicons name="stats-chart" size={36} color={colors.textSecondary} />
            </View>
          </View>

          {profiles.length === 0 ? (
            <View style={styles.emptyCard}>
              <Text style={styles.emptyTitle}>No Assessments Yet</Text>
              <Text style={styles.emptySub}>
                Take a risk assessment to get your personalized investment profile
              </Text>
            </View>
          ) : (
            profiles.map((p: any, i: number) => {
              const riskType = p.RiskName || p.RiskType || p.RiskProfile || `Profile ${i + 1}`;
              const createdDT = formatDateTime(p.CreatedAt || p.AddDate);
              const expiryDT = formatDateTime(p.ExpiresOn || p.ExpiryDate);
              const isApproved = p.Status === 1 || p.Status === '1' || p.IsActive === true;
              const pid = String(p.ID || p.Id || p.RiskProfileId || i);

              return (
                <TouchableOpacity
                  key={pid}
                  style={styles.card}
                  activeOpacity={0.85}
                  onPress={() => router.push({
                    pathname: '/profile/risk-profile/[id]',
                    params: { id: pid, type: riskType, created: p.CreatedAt || p.AddDate || '', expiry: p.ExpiresOn || '' },
                  })}
                >
                  {/* Card top row: profile name + eye icon */}
                  <View style={styles.cardTopRow}>
                    <Text style={styles.cardTitle}>{riskType}</Text>
                    <View style={styles.eyeCircle}>
                      <Ionicons name="eye-outline" size={18} color={colors.textSecondary} />
                    </View>
                  </View>

                  {/* Date row */}
                  <View style={styles.cardDateRow}>
                    <View style={styles.cardDateCol}>
                      <Text style={styles.cardDateLabel}>Created Date and Time</Text>
                      {createdDT ? (
                        <Text style={styles.cardDateValue}>{createdDT}</Text>
                      ) : null}
                    </View>
                    <View style={[styles.cardDateCol, { alignItems: 'flex-end' }]}>
                      <Text style={styles.cardDateLabel}>Expiry Date and Time</Text>
                      {expiryDT ? (
                        <Text style={styles.cardDateValue}>{expiryDT}</Text>
                      ) : null}
                    </View>
                  </View>

                  {/* Status row */}
                  <View style={styles.statusRow}>
                    {isApproved ? (
                      <View style={styles.approvedBadge}>
                        <Ionicons name="checkmark-circle" size={16} color="#27AE60" />
                        <Text style={styles.approvedText}>Approved</Text>
                      </View>
                    ) : (
                      <View style={styles.pendingBadge}>
                        <Ionicons name="time-outline" size={16} color="#E67E22" />
                        <Text style={styles.pendingText}>Pending Approval</Text>
                      </View>
                    )}

                    {!isApproved && (
                      <TouchableOpacity
                        style={styles.retriggerBtn}
                        activeOpacity={0.8}
                        onPress={(e) => { e.stopPropagation(); handleRetrigger(pid, riskType); }}
                        disabled={retriggeringId === pid}
                      >
                        {retriggeringId === pid ? (
                          <ActivityIndicator size="small" color={colors.primary} />
                        ) : (
                          <>
                            <Ionicons name="mail-outline" size={14} color={colors.primary} />
                            <Text style={styles.retriggerText}>Re-Trigger Email</Text>
                          </>
                        )}
                      </TouchableOpacity>
                    )}
                  </View>
                </TouchableOpacity>
              );
            })
          )}
        </ScrollView>
      )}

      {/* FAB */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => router.push('/profile/risk-profile/questionnaire')}
        activeOpacity={0.85}
      >
        <Ionicons name="add" size={28} color={colors.white} />
      </TouchableOpacity>
    </SafeAreaView>
  );
}

function makeStyles(colors: AppColors) {
  return StyleSheet.create({
    safe: { flex: 1, backgroundColor: colors.background },
    center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
    container: { padding: 16, paddingBottom: 100 },

    iconHeader: { alignItems: 'center', marginBottom: 20 },
    iconCircle: {
      width: 80,
      height: 80,
      borderRadius: 40,
      backgroundColor: colors.white,
      alignItems: 'center',
      justifyContent: 'center',
      shadowColor: '#000',
      shadowOpacity: 0.06,
      shadowRadius: 8,
      shadowOffset: { width: 0, height: 2 },
      elevation: 2,
    },

    emptyCard: {
      backgroundColor: colors.white,
      borderRadius: 14,
      padding: 32,
      alignItems: 'center',
      gap: 10,
    },
    emptyTitle: { fontSize: 16, fontWeight: '700', color: colors.textPrimary },
    emptySub: { fontSize: 13, color: colors.textSecondary, textAlign: 'center', lineHeight: 20 },

    card: {
      backgroundColor: colors.white,
      borderRadius: 14,
      padding: 16,
      marginBottom: 12,
      shadowColor: '#000',
      shadowOpacity: 0.04,
      shadowRadius: 6,
      shadowOffset: { width: 0, height: 1 },
      elevation: 1,
    },
    cardTopRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 14,
    },
    cardTitle: {
      fontSize: 17,
      fontWeight: '600',
      color: colors.textPrimary,
    },
    eyeCircle: {
      width: 34,
      height: 34,
      borderRadius: 17,
      borderWidth: 1,
      borderColor: colors.border,
      alignItems: 'center',
      justifyContent: 'center',
    },

    cardDateRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginBottom: 12,
    },
    cardDateCol: { flex: 1 },
    cardDateLabel: { fontSize: 11, color: colors.textTertiary, marginBottom: 3 },
    cardDateValue: { fontSize: 12, fontWeight: '700', color: colors.textPrimary },

    statusRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginTop: 4,
    },
    approvedBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 5,
    },
    approvedText: { fontSize: 13, fontWeight: '600', color: '#27AE60' },
    pendingBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 5,
    },
    pendingText: { fontSize: 13, fontWeight: '600', color: '#E67E22' },
    retriggerBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 5,
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 8,
      borderWidth: 1,
      borderColor: colors.primary,
      minWidth: 44,
      justifyContent: 'center',
    },
    retriggerText: { fontSize: 12, fontWeight: '600', color: colors.primary },

    fab: {
      position: 'absolute',
      bottom: 28,
      right: 20,
      width: 52,
      height: 52,
      borderRadius: 26,
      backgroundColor: colors.primary,
      alignItems: 'center',
      justifyContent: 'center',
      shadowColor: colors.primary,
      shadowOpacity: 0.4,
      shadowRadius: 8,
      shadowOffset: { width: 0, height: 4 },
      elevation: 6,
    },
  });
}
