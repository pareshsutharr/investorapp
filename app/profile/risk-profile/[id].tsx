import { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, ActivityIndicator, Dimensions,
} from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import ScreenHeader from '../../../src/components/common/ScreenHeader';
import { Colors } from '../../../constants/Colors';
import { getRiskProfileDetailApi } from '../../../src/api/profile';
import { useAuthStore } from '../../../src/store/authStore';

const { width } = Dimensions.get('window');
const GAUGE_WIDTH = width - 32;

const SCORE_RANGES = [
  { min: 20, max: 45, label: 'Conservative', color: '#27AE60' },
  { min: 46, max: 60, label: 'Moderately Conservative', color: '#2ECC71' },
  { min: 61, max: 75, label: 'Balanced', color: '#F1C40F' },
  { min: 76, max: 85, label: 'Moderately Balanced', color: '#E67E22' },
  { min: 86, max: 100, label: 'Aggressive', color: '#E74C3C' },
];

const TOTAL_RANGE = 80; // 100 - 20

function profileFromScore(score: number) {
  for (const r of SCORE_RANGES) {
    if (score >= r.min && score <= r.max) return r;
  }
  return SCORE_RANGES[2]; // fallback Balanced
}

function profileFromLabel(label: string) {
  const l = label?.toLowerCase() ?? '';
  if (l.includes('aggressive')) return SCORE_RANGES[4];
  if (l.includes('mod') && l.includes('balance')) return SCORE_RANGES[3];
  if (l.includes('balance')) return SCORE_RANGES[2];
  if (l.includes('mod') && l.includes('conserv')) return SCORE_RANGES[1];
  if (l.includes('conserv')) return SCORE_RANGES[0];
  return SCORE_RANGES[2];
}

function ScoreGauge({ score, profileColor }: { score: number; profileColor: string }) {
  const clampedScore = Math.min(Math.max(score, 20), 100);
  const pct = (clampedScore - 20) / TOTAL_RANGE; // 0 to 1
  const indicatorLeft = pct * (GAUGE_WIDTH - 32);

  return (
    <View style={gaugeStyles.container}>
      {/* Score circle */}
      <View style={[gaugeStyles.scoreCircle, { borderColor: profileColor }]}>
        <Text style={[gaugeStyles.scoreNum, { color: profileColor }]}>{score}</Text>
        <Text style={gaugeStyles.scoreLabel}>Score</Text>
      </View>

      {/* Color bar */}
      <View style={gaugeStyles.barWrapper}>
        <View style={gaugeStyles.bar}>
          {SCORE_RANGES.map((r, i) => {
            const segWidth = ((r.max - r.min + 1) / TOTAL_RANGE) * 100;
            return (
              <View
                key={r.label}
                style={[
                  gaugeStyles.barSegment,
                  {
                    width: `${segWidth}%` as any,
                    backgroundColor: r.color,
                    borderTopLeftRadius: i === 0 ? 6 : 0,
                    borderBottomLeftRadius: i === 0 ? 6 : 0,
                    borderTopRightRadius: i === SCORE_RANGES.length - 1 ? 6 : 0,
                    borderBottomRightRadius: i === SCORE_RANGES.length - 1 ? 6 : 0,
                  },
                ]}
              />
            );
          })}
        </View>

        {/* Indicator dot */}
        <View style={[gaugeStyles.indicator, { left: indicatorLeft, borderColor: profileColor }]} />
      </View>

      {/* Labels */}
      <View style={gaugeStyles.barLabels}>
        <Text style={[gaugeStyles.barLabelText, { color: SCORE_RANGES[0].color }]}>Conservative</Text>
        <Text style={[gaugeStyles.barLabelText, { color: SCORE_RANGES[2].color, textAlign: 'center' }]}>Balanced</Text>
        <Text style={[gaugeStyles.barLabelText, { color: SCORE_RANGES[4].color, textAlign: 'right' }]}>Aggressive</Text>
      </View>
    </View>
  );
}

const gaugeStyles = StyleSheet.create({
  container: { alignItems: 'center', paddingVertical: 8 },
  scoreCircle: { width: 100, height: 100, borderRadius: 50, borderWidth: 4, alignItems: 'center', justifyContent: 'center', backgroundColor: Colors.background, marginBottom: 20 },
  scoreNum: { fontSize: 36, fontWeight: '800' },
  scoreLabel: { fontSize: 11, color: Colors.textSecondary, marginTop: -2 },
  barWrapper: { width: GAUGE_WIDTH, height: 28, justifyContent: 'center', marginBottom: 8 },
  bar: { flexDirection: 'row', height: 14, borderRadius: 7, overflow: 'hidden' },
  barSegment: { height: 14 },
  indicator: { position: 'absolute', width: 20, height: 20, borderRadius: 10, backgroundColor: Colors.white, borderWidth: 3, top: 4, marginLeft: -10 },
  barLabels: { flexDirection: 'row', width: GAUGE_WIDTH, justifyContent: 'space-between' },
  barLabelText: { fontSize: 10, fontWeight: '600', flex: 1 },
});

export default function RiskProfileDetailScreen() {
  const { id, type, score: scoreParam, created, expiry } = useLocalSearchParams<{
    id: string; type?: string; score?: string; created?: string; expiry?: string;
  }>();
  const { user } = useAuthStore();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) { setLoading(false); return; }
    const clientId = user?.clientId || user?.userId || '';
    getRiskProfileDetailApi(id, clientId)
      .then((res) => {
        console.log('[RISK DETAIL]', JSON.stringify(res.data, null, 2));
        setData(res.data?.Data?.Model || res.data?.data || res.data);
      })
      .catch((err) => {
        console.log('[RISK DETAIL ERROR]', JSON.stringify(err?.response?.data, null, 2));
      })
      .finally(() => setLoading(false));
  }, [id]);

  // Derive display values — prefer live data, fallback to URL params
  const riskType = data?.RiskType || data?.RiskProfile || data?.ProfileType || type || '';
  const score = data?.Score ?? data?.TotalScore ?? (scoreParam ? Number(scoreParam) : null);
  const createdDate = data?.CreatedDate || data?.AssessedDate || created || null;
  const expiryDate = data?.ExpiryDate || data?.ExpireDate || expiry || null;
  const qaList: any[] = data?.QuestionAnswers || data?.Questions || data?.Answers || [];

  const profile = score != null
    ? profileFromScore(Number(score))
    : profileFromLabel(riskType);

  const formatDate = (val: any) => {
    if (!val) return null;
    try { return new Date(val).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }); }
    catch { return val; }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScreenHeader title="Risk Profile Detail" />
      {loading ? (
        <View style={styles.center}><ActivityIndicator size="large" color={Colors.primary} /></View>
      ) : (
        <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>

          {/* Header card */}
          <View style={[styles.heroCard, { backgroundColor: profile.color }]}>
            <Text style={styles.heroLabel}>RISK PROFILE</Text>
            <Text style={styles.heroType}>{riskType || profile.label}</Text>
            {createdDate && (
              <View style={styles.heroDateRow}>
                <Ionicons name="calendar-outline" size={12} color="rgba(255,255,255,0.7)" />
                <Text style={styles.heroDateText}>Created: {formatDate(createdDate)}</Text>
                {expiryDate && <Text style={styles.heroDateText}>  •  Expiry: {formatDate(expiryDate)}</Text>}
              </View>
            )}
          </View>

          {/* Score gauge */}
          {score != null && (
            <View style={styles.card}>
              <Text style={styles.sectionTitle}>Current Risk Score</Text>
              <ScoreGauge score={Number(score)} profileColor={profile.color} />
            </View>
          )}

          {/* Score range table */}
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Score Range Table</Text>
            {SCORE_RANGES.map((r) => {
              const isActive = profile.label === r.label;
              return (
                <View key={r.label} style={[styles.tableRow, isActive && { backgroundColor: r.color + '15', borderRadius: 8 }]}>
                  <View style={[styles.tableDot, { backgroundColor: r.color }]} />
                  <Text style={styles.tableRange}>{r.min}–{r.max}</Text>
                  <Text style={[styles.tableLabel, isActive && { color: r.color, fontWeight: '700' }]}>{r.label}</Text>
                  {isActive && <Ionicons name="checkmark-circle" size={16} color={r.color} />}
                </View>
              );
            })}
          </View>

          {/* Q&A */}
          {qaList.length > 0 && (
            <View style={styles.card}>
              <Text style={styles.sectionTitle}>Assessment Answers</Text>
              {qaList.map((qa: any, i: number) => {
                const question = qa.Question || qa.QuestionText || qa.question || `Question ${i + 1}`;
                const answer = qa.Answer || qa.SelectedOption || qa.OptionText || qa.answer || '—';
                return (
                  <View key={i} style={styles.qaRow}>
                    <Text style={styles.qaQuestion}>Q{i + 1}. {question}</Text>
                    <Text style={styles.qaAnswer}>{answer}</Text>
                  </View>
                );
              })}
            </View>
          )}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  container: { padding: 16, paddingBottom: 32 },

  heroCard: { borderRadius: 20, padding: 24, marginBottom: 14 },
  heroLabel: { fontSize: 11, color: 'rgba(255,255,255,0.7)', letterSpacing: 0.8, marginBottom: 6 },
  heroType: { fontSize: 28, fontWeight: '800', color: Colors.white, textTransform: 'capitalize', marginBottom: 10 },
  heroDateRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4 },
  heroDateText: { fontSize: 12, color: 'rgba(255,255,255,0.75)' },

  card: { backgroundColor: Colors.white, borderRadius: 14, padding: 18, marginBottom: 14 },
  sectionTitle: { fontSize: 12, fontWeight: '700', color: Colors.textTertiary, textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 16 },

  tableRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 9, paddingHorizontal: 4 },
  tableDot: { width: 10, height: 10, borderRadius: 5 },
  tableRange: { width: 58, fontSize: 12, color: Colors.textSecondary },
  tableLabel: { flex: 1, fontSize: 13, color: Colors.textPrimary },

  qaRow: { paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: Colors.divider },
  qaQuestion: { fontSize: 12, color: Colors.textSecondary, marginBottom: 4 },
  qaAnswer: { fontSize: 14, fontWeight: '600', color: Colors.textPrimary },
});
