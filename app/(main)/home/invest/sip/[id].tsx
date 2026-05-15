import { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../../../../../constants/Colors';
import { placeSIPOrderApi } from '../../../../../src/api/portfolio';
import { getFundDetailApi } from '../../../../../src/api/funds';
import Button from '../../../../../src/components/common/Button';

const QUICK_AMOUNTS = [5000, 10000, 30000];
const KEYS = ['1','2','3','4','5','6','7','8','9','.','0','⌫'];

export default function SIPInvestScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [amount, setAmount] = useState('0');
  const [sipDay, setSipDay] = useState(6);
  const [loading, setLoading] = useState(false);
  const [fundName, setFundName] = useState('');

  useEffect(() => {
    if (!id) return;
    getFundDetailApi(id)
      .then((res) => {
        const name = res.data?.data?.schemeName || res.data?.Data?.SchemeName || res.data?.schemeName || '';
        if (name) setFundName(name);
      })
      .catch(() => {});
  }, [id]);

  const handleKey = (k: string) => {
    if (k === '⌫') {
      setAmount((a) => (a.length > 1 ? a.slice(0, -1) : '0'));
    } else if (k === '.' && amount.includes('.')) {
      return;
    } else {
      setAmount((a) => (a === '0' ? k : a + k));
    }
  };

  const handleStartSIP = async () => {
    const amt = parseFloat(amount);
    if (!amt || amt < 100) {
      Alert.alert('Error', 'Minimum SIP amount is ₹100');
      return;
    }
    setLoading(true);
    try {
      await placeSIPOrderApi({ schemeCode: id, amount: amt, sipDay });
      Alert.alert('Success', 'SIP started successfully!', [{ text: 'OK', onPress: () => router.back() }]);
    } catch (err: any) {
      Alert.alert('Error', err?.response?.data?.message || 'SIP placement failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={22} color={Colors.textPrimary} />
        </TouchableOpacity>
        <View style={styles.headerMeta}>
          <Text style={styles.headerTitle}>SIP</Text>
          {fundName ? <Text style={styles.headerSub} numberOfLines={2}>{fundName}</Text> : null}
        </View>
      </View>

      <View style={styles.amountSection}>
        <Text style={styles.amountLabel}>Investment amount</Text>
        <Text style={styles.amountDisplay}>₹ {parseFloat(amount).toLocaleString('en-IN') || '0'}</Text>
        <View style={styles.quickRow}>
          {QUICK_AMOUNTS.map((q) => (
            <TouchableOpacity key={q} style={styles.quickBtn} onPress={() => setAmount(String(q))}>
              <Text style={styles.quickText}>+₹{q.toLocaleString('en-IN')}</Text>
            </TouchableOpacity>
          ))}
        </View>
        <TouchableOpacity style={styles.dateRow}>
          <Ionicons name="calendar-outline" size={16} color={Colors.textSecondary} />
          <Text style={styles.dateText}>  Monthly on {sipDay}th  </Text>
          <Ionicons name="chevron-down" size={14} color={Colors.textSecondary} />
        </TouchableOpacity>
      </View>

      <View style={styles.keypad}>
        {KEYS.map((k) => (
          <TouchableOpacity key={k} style={styles.key} onPress={() => handleKey(k)}>
            {k === '⌫' ? (
              <Ionicons name="backspace-outline" size={22} color={Colors.textPrimary} />
            ) : (
              <Text style={styles.keyText}>{k}</Text>
            )}
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.footer}>
        <Button title="Add to cart" onPress={() => Alert.alert('Cart', 'Added to cart')} variant="outline" style={styles.footerBtn} />
        <Button title="Start SIP" onPress={handleStartSIP} loading={loading} variant="secondary" style={styles.footerBtn} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.white },
  header: { flexDirection: 'row', alignItems: 'flex-start', paddingHorizontal: 16, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: Colors.divider },
  headerMeta: { marginLeft: 12, flex: 1 },
  headerTitle: { fontSize: 14, fontWeight: '700', color: Colors.textPrimary },
  headerSub: { fontSize: 12, color: Colors.textSecondary, marginTop: 2 },
  amountSection: { alignItems: 'center', paddingVertical: 24 },
  amountLabel: { fontSize: 14, color: Colors.textSecondary, marginBottom: 12 },
  amountDisplay: { fontSize: 36, fontWeight: '700', color: Colors.textPrimary, marginBottom: 16 },
  quickRow: { flexDirection: 'row', gap: 10, marginBottom: 14 },
  quickBtn: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, borderWidth: 1, borderColor: Colors.border },
  quickText: { fontSize: 13, color: Colors.textPrimary },
  dateRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, borderWidth: 1, borderColor: Colors.border },
  dateText: { fontSize: 13, color: Colors.textPrimary },
  keypad: { flex: 1, flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 16 },
  key: { width: '33.33%', height: 60, alignItems: 'center', justifyContent: 'center' },
  keyText: { fontSize: 22, color: Colors.textPrimary },
  footer: { flexDirection: 'row', gap: 12, padding: 16, borderTopWidth: 1, borderTopColor: Colors.divider },
  footerBtn: { flex: 1 },
});
