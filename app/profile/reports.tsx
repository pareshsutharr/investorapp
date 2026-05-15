import { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import ScreenHeader from '../../src/components/common/ScreenHeader';
import { useAppColors, AppColors } from '../../src/theme/appTheme';
import { getReportsApi } from '../../src/api/profile';

type ReportType = 'holdings' | 'clientStatement' | 'capitalGains';

const REPORTS: { label: string; type: ReportType; icon: keyof typeof Ionicons.glyphMap }[] = [
  { label: 'Holdings', type: 'holdings', icon: 'bar-chart-outline' },
  { label: 'Client Statement', type: 'clientStatement', icon: 'document-text-outline' },
  { label: 'Capital Gains', type: 'capitalGains', icon: 'trending-up-outline' },
];

export default function ReportsScreen() {
  const colors = useAppColors();
  const styles = makeStyles(colors);
  const [loading, setLoading] = useState<ReportType | null>(null);

  const handleReport = async (type: ReportType, label: string) => {
    setLoading(type);
    try {
      const res = await getReportsApi(type);
      const data = res.data;
      const url: string | undefined =
        data?.ReportUrl || data?.reportUrl || data?.Url || data?.url ||
        data?.Data?.ReportUrl || data?.Data?.reportUrl;

      if (url) {
        Alert.alert(label, `Your ${label} report is ready. URL:\n${url}`, [
          { text: 'OK' },
        ]);
      } else {
        Alert.alert(label, `${label} report generated successfully.`);
      }
    } catch (err: any) {
      const msg =
        err?.response?.data?.Error ||
        err?.response?.data?.message ||
        err?.response?.data?.Message ||
        `Failed to generate ${label} report. Please try again.`;
      Alert.alert('Error', msg);
    } finally {
      setLoading(null);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScreenHeader title="Reports" />
      <View style={styles.iconCircle}><Text style={styles.icon}>📊</Text></View>
      <View style={styles.list}>
        {REPORTS.map((r) => (
          <TouchableOpacity
            key={r.label}
            style={styles.row}
            onPress={() => handleReport(r.type, r.label)}
            disabled={loading !== null}
          >
            <View style={styles.rowLeft}>
              <Ionicons name={r.icon} size={20} color={colors.primary} style={styles.rowIcon} />
              <Text style={styles.rowLabel}>{r.label}</Text>
            </View>
            {loading === r.type ? (
              <ActivityIndicator size="small" color={colors.primary} />
            ) : (
              <Ionicons name="chevron-forward" size={18} color={colors.textTertiary} />
            )}
          </TouchableOpacity>
        ))}
      </View>
      <Text style={styles.hint}>Reports are generated as of today's date.</Text>
    </SafeAreaView>
  );
}

function makeStyles(colors: AppColors) {
  return StyleSheet.create({
    safe: { flex: 1, backgroundColor: colors.white },
    iconCircle: { width: 80, height: 80, borderRadius: 40, backgroundColor: colors.background, alignSelf: 'center', alignItems: 'center', justifyContent: 'center', marginVertical: 20 },
    icon: { fontSize: 32 },
    list: { paddingHorizontal: 16 },
    row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: colors.white, borderRadius: 8, padding: 16, marginBottom: 8, borderWidth: 1, borderColor: colors.border },
    rowLeft: { flexDirection: 'row', alignItems: 'center' },
    rowIcon: { marginRight: 12 },
    rowLabel: { fontSize: 15, fontWeight: '500', color: colors.textPrimary },
    hint: { textAlign: 'center', marginTop: 16, fontSize: 12, color: colors.textTertiary },
  });
}
