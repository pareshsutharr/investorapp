import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import ScreenHeader from '../../src/components/common/ScreenHeader';
import { Colors } from '../../constants/Colors';

const REPORTS = [
  { label: 'Holdings', icon: 'bar-chart-outline' as const },
  { label: 'Client Statement', icon: 'document-text-outline' as const },
  { label: 'Capital Gains', icon: 'trending-up-outline' as const },
];

export default function ReportsScreen() {
  return (
    <SafeAreaView style={styles.safe}>
      <ScreenHeader title="Reports" />
      <View style={styles.iconCircle}><Text style={styles.icon}>📊</Text></View>
      <View style={styles.list}>
        {REPORTS.map((r) => (
          <TouchableOpacity key={r.label} style={styles.row} onPress={() => Alert.alert('Report', `Generating ${r.label} report...`)}>
            <Text style={styles.rowLabel}>{r.label}</Text>
            <Ionicons name="chevron-forward" size={18} color={Colors.textTertiary} />
          </TouchableOpacity>
        ))}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.white },
  iconCircle: { width: 80, height: 80, borderRadius: 40, backgroundColor: Colors.background, alignSelf: 'center', alignItems: 'center', justifyContent: 'center', marginVertical: 20 },
  icon: { fontSize: 32 },
  list: { paddingHorizontal: 16 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: Colors.white, borderRadius: 8, padding: 16, marginBottom: 8, borderWidth: 1, borderColor: Colors.border },
  rowLabel: { fontSize: 15, fontWeight: '500', color: Colors.textPrimary },
});
