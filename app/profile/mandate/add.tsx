import { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import ScreenHeader from '../../../src/components/common/ScreenHeader';
import Input from '../../../src/components/common/Input';
import Button from '../../../src/components/common/Button';
import { Colors } from '../../../constants/Colors';
import {
  addMandateApi,
  BankAccount,
  checkMandateSiteApi,
  getClientTradingDetailApi,
  getMandateChannelTypesApi,
  getMandateBanksApi,
  getMandateUserCredentialsApi,
  MandateCredential,
} from '../../../src/api/profile';
import { useAuthStore } from '../../../src/store/authStore';
import { getEffectiveClientId, getEffectiveSiteMemberId, hasStaleClientId } from '../../../src/utils/client';
import { useTranslation } from '../../../src/i18n/translations';
import { useAppColors } from '../../../src/theme/appTheme';

const MANDATE_TYPE = 'N';

function formatDateInput(date: Date) {
  return date.toLocaleDateString('en-GB');
}

function parseDateInput(value: string) {
  const [day, month, year] = value.split('/').map((part) => Number(part));
  if (!day || !month || !year) return null;
  const date = new Date(year, month - 1, day);
  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) {
    return null;
  }
  return date;
}

function todayString() {
  return formatDateInput(new Date());
}

function endDateString(startValue = todayString()) {
  const date = parseDateInput(startValue) || new Date();
  date.setFullYear(date.getFullYear() + 30);
  date.setDate(date.getDate() - 1);
  return formatDateInput(date);
}

function parseList<T>(data: any): T[] {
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
  const items = parseList<any>(data);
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

function readTradeCode(item: any, userCode?: string) {
  return String(item?.TradeCode ?? item?.CLIENTCODE ?? item?.ClientCode ?? userCode ?? '');
}

function bankAccountNo(bank?: BankAccount) {
  return bank?.AccNo || bank?.AccountNo || '';
}

function bankIfsc(bank?: BankAccount) {
  return bank?.IFSCCode || bank?.IFSC || '';
}

function bankDetailId(bank?: BankAccount) {
  return String(bank?.BankdetailId ?? bank?.BankDetailId ?? bank?.ID ?? bank?.Id ?? '');
}

function bankAccountType(bank?: BankAccount) {
  const raw = bank?.AccTypeCode || bank?.AccountType || '';
  const normalized = raw.toLowerCase();
  if (normalized.includes('saving')) return 'SB';
  if (normalized.includes('current')) return 'CA';
  return raw;
}

function formatBank(bank?: BankAccount) {
  if (!bank) return 'Select approved bank';
  const accountNo = bankAccountNo(bank);
  const suffix = accountNo ? ` - ${String(accountNo).slice(-4)}` : '';
  return `${bank.BankName ?? 'Bank'}${suffix}`;
}

function maskCredentials(data: any) {
  return parseList<MandateCredential>(data).map((item) => ({
    ...item,
    Password: item.Password ? '[present]' : '',
    PassKey: item.PassKey ? '[present]' : '',
  }));
}

function sameDate(a: Date, b: Date) {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

function monthGrid(monthDate: Date) {
  const first = new Date(monthDate.getFullYear(), monthDate.getMonth(), 1);
  const start = new Date(first);
  start.setDate(first.getDate() - first.getDay());
  return Array.from({ length: 42 }, (_, index) => {
    const date = new Date(start);
    date.setDate(start.getDate() + index);
    return date;
  });
}

function DatePickerModal({
  visible,
  value,
  title,
  onClose,
  onSelect,
}: {
  visible: boolean;
  value: string;
  title: string;
  onClose: () => void;
  onSelect: (value: string) => void;
}) {
  const colors = useAppColors();
  const currentValue = parseDateInput(value) || new Date();
  const [visibleMonth, setVisibleMonth] = useState(new Date(currentValue.getFullYear(), currentValue.getMonth(), 1));

  useEffect(() => {
    if (visible) {
      const nextValue = parseDateInput(value) || new Date();
      setVisibleMonth(new Date(nextValue.getFullYear(), nextValue.getMonth(), 1));
    }
  }, [visible, value]);

  const days = monthGrid(visibleMonth);
  const monthLabel = visibleMonth.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
  const years = Array.from({ length: 81 }, (_, index) => currentValue.getFullYear() - 40 + index);
  const months = Array.from({ length: 12 }, (_, index) =>
    new Date(visibleMonth.getFullYear(), index, 1).toLocaleDateString('en-IN', { month: 'short' })
  );
  const selectedLabel = currentValue.toLocaleDateString('en-IN', {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  const moveMonth = (delta: number) => {
    setVisibleMonth((current) => new Date(current.getFullYear(), current.getMonth() + delta, 1));
  };

  return (
    <Modal transparent visible={visible} animationType="slide" onRequestClose={onClose}>
      <View style={styles.modalOverlay}>
        <TouchableOpacity style={styles.modalBackdrop} onPress={onClose} activeOpacity={1} />
        <View style={[styles.calendarSheet, { backgroundColor: colors.white }]}>
          <View style={[styles.sheetHandle, { backgroundColor: colors.divider }]} />
          <View style={styles.calendarTop}>
            <View>
              <Text style={[styles.calendarTitle, { color: colors.textPrimary }]}>{title}</Text>
              <Text style={[styles.selectedDateText, { color: colors.textSecondary }]}>{selectedLabel}</Text>
            </View>
            <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
              <Ionicons name="close" size={20} color={colors.textSecondary} />
            </TouchableOpacity>
          </View>

          <View style={styles.monthNavRow}>
            <TouchableOpacity style={[styles.calendarNav, { backgroundColor: colors.inputBg }]} onPress={() => moveMonth(-1)}>
              <Ionicons name="chevron-back" size={20} color={colors.textPrimary} />
            </TouchableOpacity>
            <Text style={[styles.calendarMonth, { color: colors.textPrimary }]}>{monthLabel}</Text>
            <TouchableOpacity style={[styles.calendarNav, { backgroundColor: colors.inputBg }]} onPress={() => moveMonth(1)}>
              <Ionicons name="chevron-forward" size={20} color={colors.textPrimary} />
            </TouchableOpacity>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.yearScroller}
          >
            {years.map((year) => {
              const active = visibleMonth.getFullYear() === year;
              return (
                <TouchableOpacity
                  key={year}
                  style={[
                    styles.yearChip,
                    { backgroundColor: colors.inputBg, borderColor: colors.border },
                    active && { backgroundColor: colors.green, borderColor: colors.green },
                  ]}
                  onPress={() => setVisibleMonth(new Date(year, visibleMonth.getMonth(), 1))}
                  activeOpacity={0.85}
                >
                  <Text style={[styles.yearChipText, { color: colors.textSecondary }, active && { color: '#FFFFFF' }]}>{year}</Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.monthScroller}
          >
            {months.map((month, index) => {
              const active = visibleMonth.getMonth() === index;
              return (
                <TouchableOpacity
                  key={month}
                  style={[
                    styles.monthChip,
                    { backgroundColor: colors.inputBg, borderColor: colors.border },
                    active && { backgroundColor: colors.green + '18', borderColor: colors.green },
                  ]}
                  onPress={() => setVisibleMonth(new Date(visibleMonth.getFullYear(), index, 1))}
                  activeOpacity={0.85}
                >
                  <Text style={[styles.monthChipText, { color: colors.textSecondary }, active && { color: colors.green }]}>{month}</Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          <View style={styles.weekRow}>
            {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((day, index) => (
              <Text key={`${day}-${index}`} style={[styles.weekText, { color: colors.textTertiary }]}>{day}</Text>
            ))}
          </View>

          <View style={styles.dayGrid}>
            {days.map((date) => {
              const inMonth = date.getMonth() === visibleMonth.getMonth();
              const active = sameDate(date, currentValue);
              const today = sameDate(date, new Date());
              return (
                <TouchableOpacity
                  key={date.toISOString()}
                  style={[
                    styles.dayCell,
                    today && { backgroundColor: colors.green + '12' },
                    active && { backgroundColor: colors.green },
                  ]}
                  onPress={() => {
                    onSelect(formatDateInput(date));
                    onClose();
                  }}
                >
                  <Text style={[
                    styles.dayText,
                    { color: colors.textPrimary },
                    !inMonth && { color: colors.textTertiary },
                    active && { color: '#FFFFFF' },
                  ]}>
                    {date.getDate()}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <View style={styles.calendarActions}>
            <TouchableOpacity onPress={onClose} style={[styles.calendarCancel, { borderColor: colors.border }]}>
              <Text style={[styles.calendarCancelText, { color: colors.textPrimary }]}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => {
                onSelect(todayString());
                onClose();
              }}
              style={[styles.calendarToday, { backgroundColor: colors.green }]}
            >
              <Text style={[styles.calendarTodayText, { color: '#FFFFFF' }]}>Today</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

function DateField({
  label,
  value,
  onPress,
}: {
  label: string;
  value: string;
  onPress: () => void;
}) {
  const colors = useAppColors();
  return (
    <TouchableOpacity style={styles.dateFieldWrap} onPress={onPress} activeOpacity={0.85}>
      <Text style={[styles.dateLabel, { color: colors.textTertiary, backgroundColor: colors.white }]}>{label}</Text>
      <View style={[styles.dateField, { backgroundColor: colors.inputBg, borderColor: colors.border }]}>
        <Ionicons name="calendar-outline" size={18} color={colors.textPrimary} />
        <Text style={[styles.dateValue, { color: colors.textPrimary }]}>{value}</Text>
        <Ionicons name="chevron-down" size={18} color={colors.textTertiary} />
      </View>
    </TouchableOpacity>
  );
}

export default function AddMandateScreen() {
  const router = useRouter();
  const { user } = useAuthStore();
  const { t } = useTranslation();
  const colors = useAppColors();
  const [banks, setBanks] = useState<BankAccount[]>([]);
  const [credentials, setCredentials] = useState<MandateCredential[]>([]);
  const [selectedBankIndex, setSelectedBankIndex] = useState(0);
  const [clientTradeId, setClientTradeId] = useState('');
  const [tradeCode, setTradeCode] = useState('');
  const [channelTypes, setChannelTypes] = useState<any[]>([]);
  const [amount, setAmount] = useState('');
  const [startDate, setStartDate] = useState(todayString());
  const [endDate, setEndDate] = useState(endDateString());
  const [untilCancelled, setUntilCancelled] = useState(true);
  const [datePickerTarget, setDatePickerTarget] = useState<'start' | 'end' | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const clientId = getEffectiveClientId(user);
  const siteMemberId = getEffectiveSiteMemberId(user);
  const canSubmit = !!clientId && !hasStaleClientId(user);
  const selectedBank = banks[selectedBankIndex];
  const selectedCredential = credentials[0];

  const updateStartDate = (value: string) => {
    setStartDate(value);
    if (untilCancelled) setEndDate(endDateString(value));
  };

  const toggleUntilCancelled = () => {
    setUntilCancelled((current) => {
      const next = !current;
      if (next) setEndDate(endDateString(startDate));
      return next;
    });
  };

  useEffect(() => {
    const load = async () => {
      if (!canSubmit) {
        setError('Please log out and log in again before creating a mandate.');
        setLoading(false);
        return;
      }

      try {
        setError('');
        const [siteRes, tradingRes, credentialRes] = await Promise.all([
          checkMandateSiteApi(),
          getClientTradingDetailApi(clientId),
          getMandateUserCredentialsApi(siteMemberId),
        ]);

        console.log('[MANDATE SITE RESPONSE]', JSON.stringify(siteRes.data, null, 2));
        console.log('[MANDATE TRADING RESPONSE]', JSON.stringify(tradingRes.data, null, 2));
        console.log('[MANDATE CREDENTIALS RESPONSE]', JSON.stringify(maskCredentials(credentialRes.data), null, 2));

        if (siteRes.data?.IsExist === false) {
          setError(siteRes.data?.Msg || 'Site is not configured for mandate creation.');
        }

        const tradingItems = parseList<any>(tradingRes.data);
        const trading = tradingItems[0] ?? firstItem(tradingRes.data);

        let bankItems: BankAccount[] = [];
        let resolvedTrading = trading;
        for (const item of tradingItems.length ? tradingItems : [trading]) {
          const candidateTradeId = readClientTradeId(item);
          if (!candidateTradeId) continue;

          try {
            console.log('[MANDATE BANKS REQUEST]', JSON.stringify({ clientId, clientTradeId: candidateTradeId, tradeCode: readTradeCode(item, user?.clientCode) }, null, 2));
            const bankRes = await getMandateBanksApi(clientId, candidateTradeId);
            console.log('[MANDATE BANKS RESPONSE]', JSON.stringify(bankRes.data, null, 2));
            bankItems = parseList<BankAccount>(bankRes.data);
            resolvedTrading = item;
            if (bankItems.length > 0) break;
          } catch (bankErr: any) {
            console.log('[MANDATE BANKS ERROR]', bankErr?.response?.status, JSON.stringify(bankErr?.response?.data ?? bankErr?.message, null, 2));
          }
        }

        setClientTradeId(readClientTradeId(resolvedTrading));
        setTradeCode(readTradeCode(resolvedTrading, user?.clientCode));

        setBanks(bankItems);
        setCredentials(parseList<MandateCredential>(credentialRes.data));
      } catch (err: any) {
        console.log('[MANDATE SETUP ERROR]', err?.response?.status, JSON.stringify(err?.response?.data ?? err?.message, null, 2));
        setError(err?.response?.data?.Message || err?.response?.data?.message || 'Could not load mandate setup details.');
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [canSubmit, clientId, siteMemberId, user?.clientCode]);

  useEffect(() => {
    const loadChannelTypes = async () => {
      const id = bankDetailId(selectedBank);
      if (!id) {
        setChannelTypes([]);
        return;
      }

      try {
        console.log('[MANDATE CHANNEL REQUEST]', JSON.stringify({ bankDetailId: id, exchangeTypeId: 1 }, null, 2));
        const res = await getMandateChannelTypesApi(id, 1);
        console.log('[MANDATE CHANNEL RESPONSE]', JSON.stringify(res.data, null, 2));
        setChannelTypes(parseList<any>(res.data));
      } catch (err: any) {
        console.log('[MANDATE CHANNEL ERROR]', err?.response?.status, JSON.stringify(err?.response?.data ?? err?.message, null, 2));
        setChannelTypes([]);
      }
    };

    loadChannelTypes();
  }, [selectedBank]);

  const selectedBankMeta = useMemo(() => {
    if (!selectedBank) return [];
    return [
      { label: 'UCC', value: selectedBank.UCC || selectedBank.TradeCode || tradeCode || '-' },
      { label: 'Account', value: bankAccountNo(selectedBank) || '-' },
      { label: 'IFSC', value: bankIfsc(selectedBank) || '-' },
      { label: 'Type', value: bankAccountType(selectedBank) || '-' },
    ];
  }, [selectedBank, tradeCode]);

  const validate = () => {
    const numericAmount = Number(amount);
    if (!selectedBank) return 'Select an approved bank account.';
    if (!selectedCredential) return 'Select exchange credentials.';
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) return 'Enter a valid mandate amount.';
    if (!startDate.trim()) return 'Enter start date.';
    if (!parseDateInput(startDate)) return 'Enter start date in DD/MM/YYYY format.';
    if (!untilCancelled && !endDate.trim()) return 'Enter end date.';
    if (!untilCancelled && !parseDateInput(endDate)) return 'Enter end date in DD/MM/YYYY format.';
    if (!untilCancelled && parseDateInput(endDate)! <= parseDateInput(startDate)!) {
      return 'End date must be after start date.';
    }
    if (!clientTradeId) return 'Could not read ClientTradeId from trading details.';
    if (!tradeCode) return 'Could not read TradeCode from trading details.';
    if (!bankAccountNo(selectedBank) || !bankIfsc(selectedBank)) return 'Selected bank is missing account number or IFSC.';
    if (!selectedCredential.UserId || !selectedCredential.MemberId || !selectedCredential.Password) {
      return 'Selected credentials are incomplete.';
    }
    return '';
  };

  const handleSubmit = async () => {
    const validationError = validate();
    if (validationError) {
      Alert.alert('Create Mandate', validationError);
      return;
    }

    setSubmitting(true);
    try {
      console.log('[MANDATE CREATE REQUEST]', JSON.stringify({
        clientId,
        clientTradeId,
        tradeCode,
        amount: Number(amount),
        startDate,
        endDate: untilCancelled ? endDateString(startDate) : endDate,
        untilCancelled,
        mandateType: MANDATE_TYPE,
        bank: selectedBank,
        credential: {
          UserId: selectedCredential.UserId,
          MemberId: selectedCredential.MemberId,
          EuinNo: selectedCredential.EuinNo,
          hasPassword: !!selectedCredential.Password,
        },
      }, null, 2));

      const res = await addMandateApi({
        clientId,
        siteMemberId,
        userName: user?.userName,
        clientTradeId,
        tradeCode,
        investorName: user?.name,
        bank: selectedBank,
        credential: selectedCredential,
        amount: Number(amount),
        startDate,
        endDate: untilCancelled ? endDateString(startDate) : endDate,
        untilCancelled,
        mandateType: MANDATE_TYPE,
      });
      console.log('[MANDATE CREATE RESPONSE]', JSON.stringify(res.data, null, 2));

      const message = res.data?.Msg || res.data?.Remark || 'Mandate request submitted.';
      const isFailure = String(message).toLowerCase().includes('fail');
      const successMessage =
        `${message}\n\nPlease check your registered email for the exchange authentication link. Verify and confirm the mandate from that email, then refresh the mandate status in the app.`;

      Alert.alert(isFailure ? 'Mandate Response' : 'Mandate Created', isFailure ? message : successMessage, [
        { text: 'Stay Here', style: 'cancel' },
        { text: 'Refresh Status', onPress: () => !isFailure && router.replace('/profile/mandate') },
      ]);
    } catch (err: any) {
      console.log('[MANDATE CREATE ERROR]', err?.response?.status, JSON.stringify(err?.response?.data ?? err?.message, null, 2));
      Alert.alert(
        'Create Mandate Failed',
        err?.response?.data?.Message || err?.response?.data?.message || err?.response?.data?.Msg || 'Could not create mandate.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      <ScreenHeader title={t('addMandate')} />

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={colors.green} />
          <Text style={[styles.loadingText, { color: colors.textSecondary }]}>Loading mandate details...</Text>
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
          {!!error && (
            <View style={[styles.errorBox, { backgroundColor: colors.red + '14', borderColor: colors.red + '55' }]}>
              <Ionicons name="warning-outline" size={18} color={colors.red} />
              <Text style={[styles.errorText, { color: colors.red }]}>{error}</Text>
            </View>
          )}

          <View style={[styles.card, { backgroundColor: colors.white, borderColor: colors.border }]}>
            <Text style={[styles.sectionTitle, { color: colors.textTertiary }]}>Approved Bank</Text>
            <View style={styles.tradeRow}>
              <Text style={[styles.tradeText, { color: colors.textSecondary }]}>UCC: {tradeCode || selectedBank?.UCC || '-'}</Text>
              <Text style={[styles.tradeText, { color: colors.textSecondary }]}>Client Trade ID: {clientTradeId || '-'}</Text>
            </View>
            {banks.length === 0 ? (
              <Text style={[styles.emptyText, { color: colors.textSecondary }]}>No approved active bank account found for this client.</Text>
            ) : (
              <>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.optionRow}>
                  {banks.map((bank, index) => {
                    const active = selectedBankIndex === index;
                    return (
                      <TouchableOpacity
                        key={`${bank.ID ?? bank.AccNo ?? index}`}
                        style={[
                          styles.optionChip,
                          { backgroundColor: colors.inputBg, borderColor: colors.border },
                          active && { backgroundColor: colors.green, borderColor: colors.green },
                        ]}
                        onPress={() => setSelectedBankIndex(index)}
                        activeOpacity={0.8}
                      >
                        <Text style={[styles.optionTitle, { color: colors.textPrimary }, active && { color: '#FFFFFF' }]}>{formatBank(bank)}</Text>
                        <Text style={[styles.optionSub, { color: colors.textSecondary }, active && { color: '#FFFFFF' }]}>{bank.BranchName ?? bank.AccountType ?? ''}</Text>
                      </TouchableOpacity>
                    );
                  })}
                </ScrollView>
                <View style={styles.metaGrid}>
                  {selectedBankMeta.map((item) => (
                    <View key={item.label} style={[styles.metaCell, { backgroundColor: colors.inputBg, borderColor: colors.border }]}>
                      <Text style={[styles.metaLabel, { color: colors.textTertiary }]}>{item.label}</Text>
                      <Text style={[styles.metaValue, { color: colors.textPrimary }]}>{item.value}</Text>
                    </View>
                  ))}
                </View>
              </>
            )}
          </View>

          {credentials.length === 0 && (
            <View style={[styles.card, { backgroundColor: colors.white, borderColor: colors.border }]}>
              <Text style={[styles.sectionTitle, { color: colors.textTertiary }]}>Exchange Setup</Text>
              <Text style={[styles.emptyText, { color: colors.textSecondary }]}>No BSE/NSE credentials found for this site.</Text>
            </View>
          )}

          <View style={[styles.card, { backgroundColor: colors.white, borderColor: colors.border }]}>
            <Text style={[styles.sectionTitle, { color: colors.textTertiary }]}>Mandate Details</Text>
            {channelTypes.length > 0 && (
              <Text style={[styles.channelText, { color: colors.textSecondary }]}>Channel type loaded: {channelTypes.length}</Text>
            )}
            <Input
              label="Mandate Type"
              value="NACH / e-Mandate"
              editable={false}
              leftIcon="document-text-outline"
            />
            <Input
              label="Amount"
              placeholder="100000"
              value={amount}
              onChangeText={setAmount}
              keyboardType="numeric"
              leftIcon="cash-outline"
            />
            <DateField
              label="Start Date"
              value={startDate}
              onPress={() => setDatePickerTarget('start')}
            />

            <TouchableOpacity style={styles.checkRow} onPress={toggleUntilCancelled} activeOpacity={0.8}>
              <View style={[
                styles.checkbox,
                { borderColor: colors.border, backgroundColor: colors.inputBg },
                untilCancelled && { borderColor: colors.green, backgroundColor: colors.green },
              ]}>
                {untilCancelled && <Ionicons name="checkmark" size={16} color="#FFFFFF" />}
              </View>
              <Text style={[styles.checkLabel, { color: colors.textPrimary }]}>Until cancelled</Text>
            </TouchableOpacity>

            {untilCancelled ? (
              <View style={[styles.untilBox, { backgroundColor: colors.inputBg }]}>
                <Ionicons name="calendar-outline" size={16} color={colors.textSecondary} />
                <Text style={[styles.untilText, { color: colors.textSecondary }]}>End date will be set to {endDateString(startDate)}</Text>
              </View>
            ) : (
              <DateField
                label="End Date"
                value={endDate}
                onPress={() => setDatePickerTarget('end')}
              />
            )}
          </View>

          <Button
            title="PLACE ORDER"
            onPress={handleSubmit}
            loading={submitting}
            disabled={!canSubmit || banks.length === 0 || credentials.length === 0}
            style={styles.placeBtn}
          />

          <DatePickerModal
            visible={datePickerTarget === 'start'}
            value={startDate}
            title="Select Start Date"
            onClose={() => setDatePickerTarget(null)}
            onSelect={updateStartDate}
          />
          <DatePickerModal
            visible={datePickerTarget === 'end'}
            value={endDate}
            title="Select End Date"
            onClose={() => setDatePickerTarget(null)}
            onSelect={setEndDate}
          />
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 10 },
  loadingText: { fontSize: 13 },
  container: { padding: 16, paddingBottom: 30 },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: Colors.white,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.red + '40',
    padding: 14,
    marginBottom: 12,
  },
  errorText: { flex: 1, fontSize: 13, color: Colors.red },
  card: { borderRadius: 8, borderWidth: 1, padding: 16, marginBottom: 12 },
  sectionTitle: { fontSize: 12, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 12 },
  tradeRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 12 },
  tradeText: { fontSize: 12, fontWeight: '600' },
  channelText: { fontSize: 12, color: Colors.textSecondary, marginBottom: 12 },
  dateFieldWrap: { marginBottom: 16 },
  dateLabel: { fontSize: 13, color: Colors.textSecondary, marginBottom: 6, fontWeight: '500' },
  dateField: {
    height: 50,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 8,
    backgroundColor: Colors.white,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  dateValue: { flex: 1, fontSize: 14, fontWeight: '700', color: Colors.textPrimary },
  optionRow: { gap: 10 },
  optionChip: { width: 210, borderWidth: 1, borderColor: Colors.border, borderRadius: 8, padding: 12, backgroundColor: Colors.background },
  optionChipActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  optionTitle: { fontSize: 13, fontWeight: '800', color: Colors.textPrimary },
  optionTitleActive: { color: Colors.white },
  optionSub: { fontSize: 11, color: Colors.textSecondary, marginTop: 4 },
  optionSubActive: { color: 'rgba(255,255,255,0.75)' },
  metaGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 14 },
  metaCell: { width: '47%', backgroundColor: Colors.background, borderRadius: 8, padding: 10 },
  metaLabel: { fontSize: 11, color: Colors.textSecondary, marginBottom: 3 },
  metaValue: { fontSize: 12, fontWeight: '700', color: Colors.textPrimary },
  emptyText: { fontSize: 13, color: Colors.textSecondary, lineHeight: 20 },
  checkRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 16 },
  checkbox: { width: 22, height: 22, borderRadius: 4, borderWidth: 1.5, borderColor: Colors.border, marginRight: 10, alignItems: 'center', justifyContent: 'center' },
  checkboxActive: { backgroundColor: Colors.green, borderColor: Colors.green },
  checkLabel: { fontSize: 14, color: Colors.textPrimary, fontWeight: '600' },
  untilBox: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: Colors.background, borderRadius: 8, padding: 12, marginBottom: 4 },
  untilText: { flex: 1, fontSize: 12, color: Colors.textSecondary },
  placeBtn: { marginTop: 4 },
  modalOverlay: { flex: 1, justifyContent: 'flex-end' },
  modalBackdrop: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.38)' },
  calendarSheet: {
    backgroundColor: Colors.white,
    borderTopLeftRadius: 18,
    borderTopRightRadius: 18,
    padding: 18,
    paddingBottom: 26,
  },
  sheetHandle: { width: 42, height: 4, borderRadius: 2, backgroundColor: Colors.divider, alignSelf: 'center', marginBottom: 14 },
  calendarTop: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 16 },
  calendarTitle: { fontSize: 12, fontWeight: '800', color: Colors.textTertiary, textTransform: 'uppercase', letterSpacing: 0.8 },
  selectedDateText: { fontSize: 18, fontWeight: '800', color: Colors.textPrimary, marginTop: 3 },
  closeBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: Colors.background, alignItems: 'center', justifyContent: 'center' },
  monthNavRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 },
  calendarNav: { width: 40, height: 40, borderRadius: 8, backgroundColor: Colors.primary + '10', alignItems: 'center', justifyContent: 'center' },
  calendarMonth: { fontSize: 16, fontWeight: '800', color: Colors.primary },
  yearScroller: { gap: 8, paddingBottom: 10 },
  yearChip: { minWidth: 66, height: 36, borderRadius: 8, backgroundColor: Colors.background, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 12 },
  yearChipActive: { backgroundColor: Colors.primary },
  yearChipText: { fontSize: 13, fontWeight: '800', color: Colors.textSecondary },
  yearChipTextActive: { color: Colors.white },
  monthScroller: { gap: 8, paddingBottom: 14 },
  monthChip: { minWidth: 54, height: 34, borderRadius: 8, borderWidth: 1, borderColor: Colors.border, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 10 },
  monthChipActive: { backgroundColor: Colors.primary + '12', borderColor: Colors.primary },
  monthChipText: { fontSize: 12, fontWeight: '800', color: Colors.textSecondary },
  monthChipTextActive: { color: Colors.primary },
  weekRow: { flexDirection: 'row', marginBottom: 8 },
  weekText: { flex: 1, textAlign: 'center', fontSize: 11, fontWeight: '800', color: Colors.textTertiary },
  dayGrid: { flexDirection: 'row', flexWrap: 'wrap' },
  dayCell: { width: '14.285%', aspectRatio: 1, alignItems: 'center', justifyContent: 'center', borderRadius: 10 },
  dayCellToday: { backgroundColor: Colors.primary + '10' },
  dayCellActive: { backgroundColor: Colors.primary },
  dayText: { fontSize: 13, fontWeight: '700', color: Colors.textPrimary },
  dayTextMuted: { color: Colors.textTertiary },
  dayTextActive: { color: Colors.white },
  calendarActions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 10, marginTop: 14 },
  calendarCancel: { height: 38, paddingHorizontal: 14, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  calendarCancelText: { fontSize: 13, fontWeight: '700', color: Colors.textSecondary },
  calendarToday: { height: 38, paddingHorizontal: 14, borderRadius: 8, backgroundColor: Colors.primary, alignItems: 'center', justifyContent: 'center' },
  calendarTodayText: { fontSize: 13, fontWeight: '800', color: Colors.white },
});
