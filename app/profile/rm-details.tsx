import { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator, TouchableOpacity, Linking } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import ScreenHeader from '../../src/components/common/ScreenHeader';
import { Colors } from '../../constants/Colors';
import { getClientProfileInfoApi, unwrapApiData } from '../../src/api/profile';
import { useAuthStore } from '../../src/store/authStore';
import { useAppColors } from '../../src/theme/appTheme';

export default function RMDetailsScreen() {
  const { user } = useAuthStore();
  const colors = useAppColors();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const clientId = user?.clientId || user?.userId || '';
    getClientProfileInfoApi(clientId)
      .then((res) => {
        console.log('RM DETAILS:', JSON.stringify(res.data, null, 2));
        setData(unwrapApiData(res.data));
      })
      .catch((err) => {
        console.error('RM DETAILS ERROR:', JSON.stringify(err?.response?.data, null, 2));
        setData({});
      })
      .finally(() => setLoading(false));
  }, [user?.clientId, user?.userId]);

  const rmName = data?.RMName;
  const rmMobile = data?.RMMobileNo;
  const rmEmail = data?.RMEmailId;
  const hasRM = !!(rmName || rmMobile || rmEmail);

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      <ScreenHeader title="RM Details" />
      {loading ? (
        <View style={styles.center}><ActivityIndicator size="large" color={colors.green} /></View>
      ) : (
        <ScrollView contentContainerStyle={styles.container}>
          {hasRM ? (
            <View style={[styles.card, { backgroundColor: colors.white }]}>
              <View style={styles.avatarRow}>
                <View style={[styles.avatar, { backgroundColor: colors.primary }]}>
                  <Text style={styles.avatarText}>{(rmName || 'R').charAt(0).toUpperCase()}</Text>
                </View>
                <View style={styles.nameBlock}>
                  <Text style={[styles.rmName, { color: colors.textPrimary }]}>{rmName || 'Relationship Manager'}</Text>
                  <Text style={[styles.rmSub, { color: colors.textSecondary }]}>Your dedicated advisor</Text>
                </View>
              </View>

              {rmMobile ? (
                <TouchableOpacity style={[styles.contactRow, { borderTopColor: colors.divider }]} onPress={() => Linking.openURL(`tel:${rmMobile}`)}>
                  <Ionicons name="call-outline" size={18} color={colors.green} />
                  <Text style={[styles.contactText, { color: colors.textPrimary }]}>{rmMobile}</Text>
                  <Ionicons name="chevron-forward" size={16} color={colors.textTertiary} style={{ marginLeft: 'auto' }} />
                </TouchableOpacity>
              ) : null}

              {rmEmail ? (
                <TouchableOpacity style={[styles.contactRow, { borderTopColor: colors.divider }]} onPress={() => Linking.openURL(`mailto:${rmEmail}`)}>
                  <Ionicons name="mail-outline" size={18} color={colors.green} />
                  <Text style={[styles.contactText, { color: colors.textPrimary }]}>{rmEmail}</Text>
                  <Ionicons name="chevron-forward" size={16} color={colors.textTertiary} style={{ marginLeft: 'auto' }} />
                </TouchableOpacity>
              ) : null}
            </View>
          ) : (
            <View style={[styles.noRMCard, { backgroundColor: colors.white }]}>
              <Ionicons name="person-outline" size={40} color={colors.textTertiary} />
              <Text style={[styles.noRMTitle, { color: colors.textPrimary }]}>No RM Assigned</Text>
              <Text style={[styles.noRMSub, { color: colors.textSecondary }]}>Contact support for assistance</Text>
            </View>
          )}

          <View style={[styles.supportCard, { backgroundColor: colors.white }]}>
            <Text style={[styles.supportTitle, { color: colors.textPrimary }]}>Support</Text>
            <TouchableOpacity style={[styles.contactRow, { borderTopColor: colors.divider }]} onPress={() => Linking.openURL('mailto:mf@growthavenues.co.in')}>
              <Ionicons name="mail-outline" size={18} color={colors.green} />
              <Text style={[styles.contactText, { color: colors.textPrimary }]}>mf@growthavenues.co.in</Text>
            </TouchableOpacity>
          </View>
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
  avatarRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 20 },
  avatar: { width: 60, height: 60, borderRadius: 30, backgroundColor: Colors.primary, alignItems: 'center', justifyContent: 'center', marginRight: 14 },
  avatarText: { fontSize: 22, fontWeight: '700', color: Colors.white },
  nameBlock: { flex: 1 },
  rmName: { fontSize: 17, fontWeight: '700', color: Colors.textPrimary },
  rmSub: { fontSize: 12, color: Colors.textSecondary, marginTop: 2 },
  contactRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, borderTopWidth: 1, borderTopColor: Colors.divider, gap: 10 },
  contactText: { fontSize: 14, color: Colors.textPrimary, flex: 1 },
  noRMCard: { backgroundColor: Colors.white, borderRadius: 10, padding: 32, marginBottom: 16, alignItems: 'center' },
  noRMTitle: { fontSize: 16, fontWeight: '700', color: Colors.textPrimary, marginTop: 12, marginBottom: 6 },
  noRMSub: { fontSize: 13, color: Colors.textSecondary },
  supportCard: { backgroundColor: Colors.white, borderRadius: 10, padding: 16 },
  supportTitle: { fontSize: 13, fontWeight: '700', color: Colors.primary, marginBottom: 4, textTransform: 'uppercase', letterSpacing: 0.5 },
});
