import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import ScreenHeader from '../../../src/components/common/ScreenHeader';
import Button from '../../../src/components/common/Button';
import { Colors } from '../../../constants/Colors';
import {
  getBrokerMandateLinksApi,
  getClientTradingDetailApi,
  getMandateListApi,
  refreshMandateStatusApi,
} from '../../../src/api/profile';
import { useAuthStore } from '../../../src/store/authStore';
import { getEffectiveClientId, hasStaleClientId } from '../../../src/utils/client';
import { useTranslation } from '../../../src/i18n/translations';
import { useAppColors } from '../../../src/theme/appTheme';

type FilterKey = 'all' | 'approved' | 'pending' | 'rejected';

const FILTERS: { key: FilterKey; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'approved', label: 'Approved' },
  { key: 'pending', label: 'Pending' },
  { key: 'rejected', label: 'Rejected' },
];

function parseItems(data: any): any[] {
  if (Array.isArray(data?.Items)) return data.Items;
  if (Array.isArray(data?.result)) return data.result;
  if (Array.isArray(data?.Data?.Items)) return data.Data.Items;
  if (Array.isArray(data?.Model)) return data.Model;
  if (Array.isArray(data?.Data?.Model)) return data.Data.Model;
  if (Array.isArray(data?.Data)) return data.Data;
  if (Array.isArray(data?.data)) return data.data;
  if (Array.isArray(data)) return data;
  return [];
}

function firstItem(data: any): any {
  const items = parseItems(data);
  return items[0] ?? data?.ClientProfileDetail ?? data?.Data?.Model ?? data;
}

function readClientTradeId(item: any) {
  return String(
    item?.ClientTradeId ??
    item?.ClientTradeID ??
    item?.ClientTradingDetailId ??
    item?.ClientTradingDetailID ??
    item?.ID ??
    item?.Id ??
    ''
  );
}

function rowId(item: any, index: number) {
  return String(item.ID ?? item.Id ?? item.MandateId ?? item.mandateId ?? item.SiteTransactionDetailsId ?? index);
}

function mandateNumber(item: any, index: number) {
  return String(item.MandateNumber ?? item.MandateNo ?? item.mandateNumber ?? item.mandateNo ?? rowId(item, index));
}

function refreshPayload(item: any, index: number) {
  return {
    mandateNumber: mandateNumber(item, index),
    clientCode: String(item.TradeCode ?? item.ClientCode ?? item.CLIENTCODE ?? ''),
    id: String(item.ID ?? item.Id ?? ''),
    brokerId: item.BrokerId ?? item.BrokerID ?? '',
    siteTransactionDetailsId: String(item.SiteTransactionDetailsId ?? item.Siteid ?? item.SiteId ?? ''),
  };
}

function statusText(item: any) {
  return String(item.Status ?? item.status ?? item.MandateStatus ?? 'Pending');
}

function statusKind(status: string): FilterKey {
  const normalized = status.toLowerCase();
  if (normalized.includes('approve') || normalized.includes('success')) return 'approved';
  if (normalized.includes('reject') || normalized.includes('fail') || normalized.includes('cancel')) return 'rejected';
  return 'pending';
}

function formatCurrency(value: any) {
  const amount = Number(value);
  if (!Number.isFinite(amount)) return '-';
  return `Rs ${amount.toLocaleString('en-IN')}`;
}

function formatDate(value: any) {
  if (!value) return '-';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

function statusMessage(message: string) {
  const normalized = message.toLowerCase();
  if (normalized.includes('waiting for client authentication')) {
    return 'Waiting for client authentication. Please check your registered email, verify the exchange mandate link, then refresh this status again.';
  }
  return message;
}

export default function MandateListScreen() {
  const router = useRouter();
  const { user } = useAuthStore();
  const { t } = useTranslation();
  const colors = useAppColors();
  const [mandates, setMandates] = useState<any[]>([]);
  const [brokerLinks, setBrokerLinks] = useState<any[]>([]);
  const [filter, setFilter] = useState<FilterKey>('all');
  const [loading, setLoading] = useState(true);
  const [refreshingList, setRefreshingList] = useState(false);
  const [refreshing, setRefreshing] = useState<string | null>(null);
  const [error, setError] = useState('');

  const clientId = getEffectiveClientId(user);
  const canLoad = !!clientId && !hasStaleClientId(user);

  const loadMandates = useCallback(async (showSpinner = false) => {
    if (!canLoad) {
      setMandates([]);
      setError('Please log out and log in again before viewing mandates.');
      setLoading(false);
      return;
    }

    if (showSpinner) setLoading(true);
    setError('');
    try {
      const tradingRes = await getClientTradingDetailApi(clientId).catch((err) => {
        console.log('[MANDATE TRADING ERROR]', err?.response?.status, JSON.stringify(err?.response?.data ?? err?.message, null, 2));
        return null;
      });
      const trading = firstItem(tradingRes?.data);
      const clientTradeId = readClientTradeId(trading);

      console.log('[MANDATE LIST REQUEST]', JSON.stringify({ clientId, clientTradeId, trading }, null, 2));

      const [listRes, linkRes] = await Promise.all([
        getMandateListApi(clientId, { clientTradeId }),
        getBrokerMandateLinksApi(clientId).catch(() => ({ data: [] })),
      ]);
      console.log('[MANDATE LIST RESPONSE]', JSON.stringify(listRes.data, null, 2));
      console.log('[MANDATE BROKER LINKS RESPONSE]', JSON.stringify(linkRes.data, null, 2));
      setMandates(parseItems(listRes.data));
      setBrokerLinks(parseItems(linkRes.data));
    } catch (err: any) {
      console.log('[MANDATE LIST ERROR]', err?.response?.status, JSON.stringify(err?.response?.data ?? err?.message, null, 2));
      setError(err?.response?.data?.Message || err?.response?.data?.message || 'Could not load mandates.');
      setMandates([]);
    } finally {
      setLoading(false);
      setRefreshingList(false);
    }
  }, [canLoad, clientId]);

  useEffect(() => {
    loadMandates(true);
  }, [loadMandates]);

  useFocusEffect(
    useCallback(() => {
      loadMandates(false);
    }, [loadMandates]),
  );

  const filteredMandates = useMemo(() => {
    if (filter === 'all') return mandates;
    return mandates.filter((item) => statusKind(statusText(item)) === filter);
  }, [filter, mandates]);

  const counts = useMemo(() => {
    return mandates.reduce(
      (acc, item) => {
        acc.all += 1;
        acc[statusKind(statusText(item))] += 1;
        return acc;
      },
      { all: 0, approved: 0, pending: 0, rejected: 0 } as Record<FilterKey, number>,
    );
  }, [mandates]);

  const handlePullRefresh = () => {
    setRefreshingList(true);
    loadMandates(false);
  };

  const handleRefresh = async (item: any, index: number) => {
    const payload = refreshPayload(item, index);
    const refreshId = payload.mandateNumber || rowId(item, index);
    if (!payload.mandateNumber || !payload.clientCode || !payload.id || !payload.siteTransactionDetailsId) {
      Alert.alert('Refresh Failed', 'This mandate is missing required refresh details.');
      console.log('[MANDATE STATUS MISSING PAYLOAD]', JSON.stringify({ payload, item }, null, 2));
      return;
    }

    setRefreshing(refreshId);
    try {
      console.log('[MANDATE STATUS REQUEST]', JSON.stringify(payload, null, 2));
      const res = await refreshMandateStatusApi(payload);
      console.log('[MANDATE STATUS RESPONSE]', JSON.stringify(res.data, null, 2));
      const remark = res.data?.Remark || res.data?.Msg || res.data?.message || 'Status refreshed.';
      await loadMandates(false);
      Alert.alert('Mandate Status', statusMessage(remark));
    } catch (err: any) {
      Alert.alert(
        'Refresh Failed',
        err?.response?.data?.Message || err?.response?.data?.message || 'Could not refresh mandate status.',
      );
    } finally {
      setRefreshing(null);
    }
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      <ScreenHeader title={t('mandate')} />

      <View style={[styles.summary, { backgroundColor: colors.white, borderColor: colors.border }]}>
        <View>
          <Text style={[styles.summaryLabel, { color: colors.textSecondary }]}>{t('activeMandates')}</Text>
          <Text style={[styles.summaryValue, { color: colors.green }]}>{counts.approved}</Text>
        </View>
        <View style={[styles.summaryDivider, { backgroundColor: colors.divider }]} />
        <View>
          <Text style={[styles.summaryLabel, { color: colors.textSecondary }]}>{t('pending')}</Text>
          <Text style={[styles.summaryValue, { color: colors.orange }]}>{counts.pending}</Text>
        </View>
        <Button
          title={t('addMandate')}
          onPress={() => router.push('/profile/mandate/add')}
          style={styles.addBtn}
          textStyle={styles.addBtnText}
        />
      </View>

      {brokerLinks.length > 0 && (
        <View style={[styles.linkBox, { backgroundColor: colors.green + '12' }]}>
          <Ionicons name="link-outline" size={16} color={colors.green} />
          <Text style={[styles.linkText, { color: colors.green }]}>
            Broker links: e-mandate {brokerLinks[0]?.LinkToEMandate ?? '-'} | physical{' '}
            {brokerLinks[0]?.LinkToPhysicalMandate ?? '-'}
          </Text>
        </View>
      )}

      <View style={styles.filterRow}>
        {FILTERS.map((item) => {
          const active = filter === item.key;
          return (
            <TouchableOpacity
              key={item.key}
              style={[
                styles.filterChip,
                { backgroundColor: colors.white, borderColor: colors.border },
                active && { backgroundColor: colors.green, borderColor: colors.green },
              ]}
              onPress={() => setFilter(item.key)}
              activeOpacity={0.8}
            >
              <Text style={[styles.filterText, { color: active ? '#FFFFFF' : colors.textSecondary }]}>
                {t(item.key)} {counts[item.key]}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={colors.green} />
          <Text style={[styles.loadingText, { color: colors.textSecondary }]}>Loading mandates...</Text>
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={styles.list}
          refreshControl={
            <RefreshControl refreshing={refreshingList} onRefresh={handlePullRefresh} tintColor={colors.green} />
          }
          showsVerticalScrollIndicator={false}
        >
          {!!error && (
            <View style={[styles.errorBox, { backgroundColor: colors.white, borderColor: colors.red + '55' }]}>
              <Ionicons name="warning-outline" size={18} color={colors.red} />
              <Text style={[styles.errorText, { color: colors.red }]}>{error}</Text>
            </View>
          )}

          {!error && filteredMandates.length === 0 && (
            <View style={[styles.emptyBox, { backgroundColor: colors.white }]}>
              <Ionicons name="document-text-outline" size={34} color={colors.textTertiary} />
              <Text style={[styles.emptyTitle, { color: colors.textPrimary }]}>No mandates found</Text>
              <Text style={[styles.emptyText, { color: colors.textSecondary }]}>Create a new mandate or pull down to reload the list.</Text>
            </View>
          )}

          {filteredMandates.map((item, index) => {
            const id = rowId(item, index);
            const refreshId = mandateNumber(item, index);
            const status = statusText(item);
            const kind = statusKind(status);
            const isRefreshing = refreshing === refreshId;
            return (
              <View key={`${id}-${index}`} style={[styles.card, { backgroundColor: colors.white, borderColor: colors.border }]}>
                <View style={styles.cardHeader}>
                  <View style={[styles.bankIcon, { backgroundColor: colors.green + '12' }]}>
                    <Ionicons name="business-outline" size={20} color={colors.green} />
                  </View>
                  <View style={styles.cardTitleWrap}>
                    <Text style={[styles.bankName, { color: colors.textPrimary }]}>{item.BankName ?? item.bank ?? 'Bank mandate'}</Text>
                    <Text style={[styles.accountText, { color: colors.textSecondary }]}>A/c {item.AccNo ?? item.accountno ?? '-'}</Text>
                  </View>
                  <TouchableOpacity
                    style={[styles.refreshBtn, { backgroundColor: colors.inputBg }]}
                    onPress={() => handleRefresh(item, index)}
                    disabled={isRefreshing}
                    activeOpacity={0.8}
                  >
                    {isRefreshing ? (
                      <ActivityIndicator size="small" color={colors.green} />
                    ) : (
                      <Ionicons name="refresh-outline" size={18} color={colors.green} />
                    )}
                  </TouchableOpacity>
                </View>

                <View style={styles.statusLine}>
                  <View style={[styles.statusDot, styles[`${kind}Dot`]]} />
                  <Text style={[styles.statusValue, styles[`${kind}Text`]]}>{status}</Text>
                  <Text style={[styles.mandateNo, { color: colors.textSecondary }]}>Mandate {mandateNumber(item, index)}</Text>
                </View>

                <View style={styles.detailGrid}>
                  <View style={[styles.detailCell, { backgroundColor: colors.inputBg }]}>
                    <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>Amount</Text>
                    <Text style={[styles.fieldValue, { color: colors.textPrimary }]}>{formatCurrency(item.MandateAmount ?? item.Amount ?? item.amount)}</Text>
                  </View>
                  <View style={[styles.detailCell, { backgroundColor: colors.inputBg }]}>
                    <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>Start</Text>
                    <Text style={[styles.fieldValue, { color: colors.textPrimary }]}>{formatDate(item.StartDate ?? item.startDate)}</Text>
                  </View>
                  <View style={[styles.detailCell, { backgroundColor: colors.inputBg }]}>
                    <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>End</Text>
                    <Text style={[styles.fieldValue, { color: colors.textPrimary }]}>{formatDate(item.EndDate ?? item.endDate)}</Text>
                  </View>
                </View>
              </View>
            );
          })}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  summary: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 16,
    marginTop: 12,
    padding: 16,
    borderRadius: 8,
    borderWidth: 1,
  },
  summaryLabel: { fontSize: 12, marginBottom: 2 },
  summaryValue: { fontSize: 22, fontWeight: '800' },
  summaryDivider: { width: 1, height: 36, marginHorizontal: 18 },
  addBtn: { minWidth: 108, height: 40, marginLeft: 'auto' },
  addBtnText: { fontSize: 12 },
  linkBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderRadius: 8,
    marginHorizontal: 16,
    marginTop: 10,
    padding: 12,
  },
  linkText: { flex: 1, fontSize: 12 },
  filterRow: { flexDirection: 'row', gap: 8, paddingHorizontal: 16, paddingTop: 14, paddingBottom: 8 },
  filterChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  filterChipActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  filterText: { fontSize: 12, fontWeight: '700', color: Colors.textSecondary },
  filterTextActive: { color: Colors.white },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 10 },
  loadingText: { fontSize: 13 },
  list: { padding: 16, paddingBottom: 28 },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: Colors.white,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.red + '40',
    padding: 14,
  },
  errorText: { flex: 1, fontSize: 13 },
  emptyBox: { alignItems: 'center', backgroundColor: Colors.white, borderRadius: 8, padding: 28, marginTop: 16 },
  emptyTitle: { fontSize: 16, fontWeight: '800', color: Colors.textPrimary, marginTop: 10 },
  emptyText: { fontSize: 13, color: Colors.textSecondary, textAlign: 'center', marginTop: 6, lineHeight: 20 },
  card: { backgroundColor: Colors.white, borderRadius: 8, padding: 16, marginBottom: 12, borderWidth: 1, borderColor: Colors.border },
  cardHeader: { flexDirection: 'row', alignItems: 'center' },
  bankIcon: { width: 40, height: 40, borderRadius: 8, backgroundColor: Colors.primary + '10', alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  cardTitleWrap: { flex: 1 },
  bankName: { fontSize: 15, fontWeight: '800', color: Colors.textPrimary },
  accountText: { fontSize: 12, color: Colors.textSecondary, marginTop: 2 },
  refreshBtn: { width: 36, height: 36, borderRadius: 8, alignItems: 'center', justifyContent: 'center', backgroundColor: Colors.background },
  statusLine: { flexDirection: 'row', alignItems: 'center', gap: 7, marginTop: 14 },
  statusDot: { width: 8, height: 8, borderRadius: 4 },
  approvedDot: { backgroundColor: Colors.green },
  pendingDot: { backgroundColor: Colors.orange },
  rejectedDot: { backgroundColor: Colors.red },
  allDot: { backgroundColor: Colors.textTertiary },
  statusValue: { fontSize: 12, fontWeight: '800' },
  approvedText: { color: Colors.green },
  pendingText: { color: Colors.orange },
  rejectedText: { color: Colors.red },
  allText: { color: Colors.textTertiary },
  mandateNo: { marginLeft: 'auto', fontSize: 12, color: Colors.textSecondary },
  detailGrid: { flexDirection: 'row', gap: 10, marginTop: 14 },
  detailCell: { flex: 1, backgroundColor: Colors.background, borderRadius: 8, padding: 10 },
  fieldLabel: { fontSize: 11, color: Colors.textSecondary, marginBottom: 4 },
  fieldValue: { fontSize: 13, fontWeight: '700', color: Colors.textPrimary },
});
