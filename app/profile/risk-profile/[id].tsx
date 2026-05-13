import { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, ActivityIndicator, Dimensions, TouchableOpacity,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as SecureStore from 'expo-secure-store';
import { Colors } from '../../../constants/Colors';
import {
  getRiskProfileAnswerDetailApi,
  getRiskProfileDetailApi,
  getSurveyListApi,
  getSurveyQuestionsApi,
} from '../../../src/api/profile';
import { useAuthStore } from '../../../src/store/authStore';
import { getEffectiveClientId } from '../../../src/utils/client';

const SCREEN_W = Dimensions.get('window').width;
const SHOW_DATE_VALUES = false;
const GAUGE_SIZE = Math.min(SCREEN_W - 70, 322);
const R = GAUGE_SIZE / 2;
const ARC_OUTER_R = R - 6;
const ARC_INNER_R = R - 58;
const MID_R = (ARC_OUTER_R + ARC_INNER_R) / 2;
const ARC_THICKNESS = ARC_OUTER_R - ARC_INNER_R;
const TICKS = 96;
const TICK_W = (Math.PI * MID_R) / TICKS + 3;

const NEEDLE_H = ARC_INNER_R + 8;
const HUB_R = 15;

const SCORE_RANGES = [
  { min: 20, max: 45, label: 'Conservative', color: '#159B52' },
  { min: 46, max: 60, label: 'Moderately Conservative', color: '#CDE51B' },
  { min: 61, max: 75, label: 'Balanced', color: '#F1F116' },
  { min: 76, max: 85, label: 'Moderately Balanced', color: '#F5A623' },
  { min: 86, max: 100, label: 'Aggressive', color: '#E51F31' },
];

function colorForScore(score: number): string {
  return profileFromScore(score).color;
}

function profileFromScore(score: number) {
  return SCORE_RANGES.find(r => score >= r.min && score <= r.max) ?? SCORE_RANGES[2];
}

function profileFromLabel(label: string) {
  const l = (label ?? '').toLowerCase();
  if (l.includes('aggressive')) return SCORE_RANGES[4];
  if (l.includes('mod') && l.includes('bal')) return SCORE_RANGES[3];
  if (l.includes('bal')) return SCORE_RANGES[2];
  if (l.includes('mod') && l.includes('con')) return SCORE_RANGES[1];
  if (l.includes('con')) return SCORE_RANGES[0];
  return SCORE_RANGES[2];
}

function SemiGauge({ score }: { score: number }) {
  const clampedScore = Math.min(Math.max(score, 20), 100);
  const scoreAngle = ((clampedScore - 20) / 80) * 180 - 90;
  const needleAngle = scoreAngle - 90;

  return (
    <View style={styles.gaugeWrap}>
      {/* Colored arc ticks */}
      {Array.from({ length: TICKS }).map((_, i) => {
        const pct = i / (TICKS - 1);
        const theta = pct * 180 - 90;
        const thetaRad = (theta * Math.PI) / 180;
        const cx = R + MID_R * Math.sin(thetaRad);
        const cy = R - MID_R * Math.cos(thetaRad);
        const scoreAtTick = 20 + pct * 80;
        return (
          <View
            key={i}
            style={{
              position: 'absolute',
              width: TICK_W,
              height: ARC_THICKNESS,
              left: cx - TICK_W / 2,
              top: cy - ARC_THICKNESS / 2,
              backgroundColor: colorForScore(scoreAtTick),
              borderRadius: 2,
              transform: [{ rotate: `${theta}deg` }],
            }}
          />
        );
      })}

      {/* Needle: container is 2×NEEDLE_H wide so its center lands on (R,R) — the gauge hub.
          The needle triangle sits in the right half, base at container center = gauge center. */}
      <View
        style={{
          position: 'absolute',
          width: NEEDLE_H * 2,
          height: NEEDLE_H,
          left: R - NEEDLE_H,
          top: R - NEEDLE_H / 2,
          transform: [{ rotate: `${needleAngle}deg` }],
        }}
      >
        <View style={styles.needlePointer} />
      </View>

      {/* Hub circle at center */}
      <View
        style={{
          position: 'absolute',
          width: HUB_R * 2,
          height: HUB_R * 2,
          borderRadius: HUB_R,
          backgroundColor: '#1B1B1B',
          left: R - HUB_R,
          top: R - HUB_R,
        }}
      />
      {/* Inner hub white dot */}
      <View
        style={{
          position: 'absolute',
          width: HUB_R - 5,
          height: HUB_R - 5,
          borderRadius: (HUB_R - 5) / 2,
          backgroundColor: Colors.white,
          left: R - (HUB_R - 5) / 2,
          top: R - (HUB_R - 5) / 2,
        }}
      />
    </View>
  );
}

function formatDateTime(val: any): string {
  if (!val) return '-';
  try {
    const d = new Date(val);
    const dd = String(d.getDate()).padStart(2, '0');
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const yyyy = d.getFullYear();
    let h = d.getHours();
    const min = String(d.getMinutes()).padStart(2, '0');
    const ampm = h >= 12 ? 'PM' : 'AM';
    h = h % 12 || 12;
    return `${dd}-${mm}-${yyyy} ${String(h).padStart(2, '0')}:${min} ${ampm}`;
  } catch { return String(val); }
}

function midpointForProfile(profile: { min: number; max: number }) {
  return Math.round((profile.min + profile.max) / 2);
}

const QUESTION_KEYS = [
  'Question',
  'QuestionName',
  'QuestionText',
  'Questions',
  'SurveyQuestion',
  'SurveyQuestionText',
  'question',
  'questionName',
  'questionText',
  'questions',
];

const ANSWER_KEYS = [
  'Answer',
  'AnswerText',
  'SelectedAnswer',
  'SelectedOption',
  'SelectedOptionText',
  'DescriptiveAnswer',
  'OptionText',
  'SurveyAnswer',
  'answer',
  'answerText',
  'selectedAnswer',
  'selectedOption',
  'descriptiveAnswer',
  'optionText',
];

function firstText(source: any, keys: string[]): string {
  if (!source || typeof source !== 'object') return '';
  for (const key of keys) {
    const value = source[key];
    if (typeof value === 'string' && value.trim()) return value.trim();
    if (typeof value === 'number') return String(value);
  }
  return '';
}

function selectedAnswerFromArray(items: any[]): string {
  const selected =
    items.find((item) => item?.IsSelected || item?.isSelected || item?.Selected || item?.selected) ??
    items.find((item) => item?.IsAnswer || item?.isAnswer || item?.IsChecked || item?.isChecked) ??
    items[0];

  return firstText(selected, ANSWER_KEYS);
}

function normalizeQaItem(item: any, index: number = 0) {
  if (!item || typeof item !== 'object') return null;

  const question =
    firstText(item, QUESTION_KEYS) ||
    firstText(item.QuestionMaster, QUESTION_KEYS) ||
    firstText(item.SurveyQuestion, QUESTION_KEYS) ||
    firstText(item.QuestionDetail, QUESTION_KEYS);

  let answer =
    firstText(item, ANSWER_KEYS) ||
    firstText(item.AnswerDetail, ANSWER_KEYS) ||
    firstText(item.SelectedAnswerDetail, ANSWER_KEYS) ||
    firstText(item.SelectedOptionDetail, ANSWER_KEYS);

  const nestedAnswers =
    item.Answers ||
    item.SurveyAnswers ||
    item.Options ||
    item.QuestionOptions ||
    item.SelectedAnswers;

  if (!answer && Array.isArray(nestedAnswers)) {
    answer = selectedAnswerFromArray(nestedAnswers);
  }

  if (!question && !answer) return null;

  return {
    id: String(item.ID ?? item.Id ?? item.QuestionId ?? item.questionId ?? index),
    question: question || `Question ${index + 1}`,
    answer: answer || '-',
  };
}

function extractQuestionAnswers(source: any): Array<{ id: string; question: string; answer: string }> {
  const results: Array<{ id: string; question: string; answer: string }> = [];
  const seen = new Set<string>();

  const addItems = (items: any[]) => {
    items
      .map(normalizeQaItem)
      .filter(Boolean)
      .forEach((item: any) => {
        const key = `${item.question}|${item.answer}`;
        if (!seen.has(key)) {
          seen.add(key);
          results.push(item);
        }
      });
  };

  const visit = (node: any, depth = 0) => {
    if (!node || depth > 4) return;

    if (Array.isArray(node)) {
      const hasQaShape = node.some((item) => {
        if (!item || typeof item !== 'object') return false;
        return !!firstText(item, QUESTION_KEYS) || !!firstText(item, ANSWER_KEYS);
      });

      if (hasQaShape) addItems(node);
      node.forEach((item) => visit(item, depth + 1));
      return;
    }

    if (typeof node !== 'object') return;

    [
      node.QuestionAnswers,
      node.QuestionsAnswers,
      node.SurveyQuestionAnswers,
      node.ClientRiskProfileDetails,
      node.RiskProfileDetails,
      node.RiskProfileDetail,
      node.Answers,
      node.Questions,
    ].forEach((items) => {
      if (Array.isArray(items)) addItems(items);
    });

    Object.values(node).forEach((value) => {
      if (Array.isArray(value) || (value && typeof value === 'object')) {
        visit(value, depth + 1);
      }
    });
  };

  visit(source);
  return results;
}

type SurveyLookup = Record<string, { question: string; answers: Record<string, string> }>;
type QaItem = { id: string; question: string; answer: string };

function arrayFromApiShape(data: any): any[] {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.Model)) return data.Model;
  if (Array.isArray(data?.Items)) return data.Items;
  if (Array.isArray(data?.Data?.Model)) return data.Data.Model;
  if (Array.isArray(data?.Data?.Items)) return data.Data.Items;
  if (Array.isArray(data?.Data)) return data.Data;
  if (Array.isArray(data?.SurveyQuestions)) return data.SurveyQuestions;
  if (Array.isArray(data?.Questions)) return data.Questions;
  if (Array.isArray(data?.QuestionList)) return data.QuestionList;
  if (Array.isArray(data?.data)) return data.data;
  return [];
}

function buildSurveyLookup(data: any): SurveyLookup {
  return arrayFromApiShape(data).reduce((lookup: SurveyLookup, question: any, index: number) => {
    // API returns: ID (question ID), Question (text), Answers[].ID (answer ID), Answers[].Answer (text)
    const questionId =
      question?.ID ?? question?.Id ?? question?.id ??
      question?.QuestionId ?? question?.SurveyQuestionId ?? question?.questionId;
    if (questionId == null) return lookup;

    const questionText =
      question?.Question ||
      firstText(question, QUESTION_KEYS) ||
      `Question ${index + 1}`;

    const rawAnswers =
      question?.Answers ??
      question?.SurveyAnswers ??
      question?.Options ??
      question?.options ??
      question?.SurveyOptions ??
      question?.AnswerOptions ??
      [];

    const answers = Array.isArray(rawAnswers)
      ? rawAnswers.reduce((acc: Record<string, string>, answer: any, answerIndex: number) => {
        // API returns: ID (answer ID), Answer (text), Score
        const answerId =
          answer?.ID ?? answer?.Id ?? answer?.id ??
          answer?.AnswerId ?? answer?.SurveyAnswerId ?? answer?.OptionId ??
          answerIndex + 1;
        const answerText =
          answer?.Answer ||
          firstText(answer, ANSWER_KEYS) ||
          `Answer ${answerIndex + 1}`;
        acc[String(answerId)] = String(answerText);
        return acc;
      }, {})
      : {};

    lookup[String(questionId)] = { question: String(questionText), answers };
    return lookup;
  }, {});
}

function extractIdQuestionAnswers(
  source: any,
  lookup: SurveyLookup
): QaItem[] {
  const results: QaItem[] = [];
  const seen = new Set<string>();

  const add = (item: any, index: number) => {
    if (!item || typeof item !== 'object') return;
    const questionId = item.QuestionId ?? item.questionId ?? item.SurveyQuestionId ?? item.surveyQuestionId;
    const answerId = item.AnswerId ?? item.answerId ?? item.SurveyAnswerId ?? item.surveyAnswerId;
    if (questionId == null || answerId == null) return;

    const questionLookup = lookup[String(questionId)];
    const question =
      firstText(item, QUESTION_KEYS) ||
      questionLookup?.question ||
      '';
    const answer =
      firstText(item, ANSWER_KEYS) ||
      questionLookup?.answers?.[String(answerId)] ||
      '';
    if (!question || !answer) return;

    const key = `${questionId}|${answerId}`;
    if (seen.has(key)) return;
    seen.add(key);
    results.push({
      id: String(item.ID ?? item.Id ?? key),
      question: question || `Question ${index + 1}`,
      answer,
    });
  };

  const visit = (node: any, depth = 0) => {
    if (!node || depth > 5) return;
    if (Array.isArray(node)) {
      node.forEach((item, index) => {
        add(item, index);
        visit(item, depth + 1);
      });
      return;
    }
    if (typeof node !== 'object') return;
    add(node, results.length);
    Object.values(node).forEach((value) => {
      if (Array.isArray(value) || (value && typeof value === 'object')) visit(value, depth + 1);
    });
  };

  visit(source);
  return results;
}

function mergeQaLists(
  textList: QaItem[],
  idList: QaItem[],
  cacheList: QaItem[] = []
) {
  const seen = new Set<string>();
  return [...textList, ...idList, ...cacheList].filter((item) => {
    const key = `${item.question}|${item.answer}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function parseCachedQa(value: string | null): QaItem[] {
  if (!value) return [];
  try {
    const parsed = JSON.parse(value);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .map((item, index) => ({
        id: String(item.id ?? item.questionId ?? index),
        question: String(item.question ?? ''),
        answer: String(item.answer ?? ''),
      }))
      .filter((item) => item.question && item.answer);
  } catch {
    return [];
  }
}

function firstRecord(source: any): any {
  if (Array.isArray(source)) return source[0] ?? null;
  if (Array.isArray(source?.Model)) return source.Model[0] ?? null;
  if (Array.isArray(source?.Items)) return source.Items[0] ?? null;
  if (Array.isArray(source?.Data?.Model)) return source.Data.Model[0] ?? null;
  if (Array.isArray(source?.Data?.Items)) return source.Data.Items[0] ?? null;
  if (Array.isArray(source?.Data)) return source.Data[0] ?? null;
  if (Array.isArray(source?.data)) return source.data[0] ?? null;
  return source && typeof source === 'object' ? source : null;
}


function firstSurveyId(data: any): number | null {
  const first = arrayFromApiShape(data)[0];
  const id = first?.SurveyID ?? first?.SurveyId ?? first?.surveyId ?? first?.ID ?? first?.Id;
  return id != null ? Number(id) : null;
}

export default function RiskProfileDetailScreen() {
  const router = useRouter();
  const { id, type, created, expiry } = useLocalSearchParams<{
    id: string; type?: string; created?: string; expiry?: string;
  }>();
  const { user } = useAuthStore();
  const [data, setData] = useState<any>(null);
  const [answerDetail, setAnswerDetail] = useState<any>(null);
  const [surveyLookup, setSurveyLookup] = useState<SurveyLookup>({});
  const [cachedQaList, setCachedQaList] = useState<QaItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) { setLoading(false); return; }
    const clientId = getEffectiveClientId(user);
    getRiskProfileDetailApi(id, clientId)
      .then(async (res) => {
        const detail = res.data?.Data?.Model || res.data?.data || res.data;
        setData(detail);

        try {
          const cacheKey = `risk_profile_answers_${clientId}_${id}`;
          let cached = await SecureStore.getItemAsync(cacheKey);

          // Fallback: use '_latest' key for profiles created within the last 30 minutes
          // (catches the case where latestProfileId() returned wrong/empty ID at submission time)
          if (!cached && created) {
            const createdMs = new Date(String(created)).getTime();
            const isRecent = !isNaN(createdMs) && (Date.now() - createdMs < 30 * 60 * 1000);
            if (isRecent) {
              cached = await SecureStore.getItemAsync(`risk_profile_answers_${clientId}_latest`);
            }
          }

          setCachedQaList(parseCachedQa(cached));
        } catch {}

        try {
          const answerRes = await getRiskProfileAnswerDetailApi(id, clientId);
          setAnswerDetail(answerRes.data?.Data?.Model || answerRes.data?.data || answerRes.data);
        } catch (answerErr) {
          console.log('[RISK DETAIL ANSWERS ERROR]', JSON.stringify((answerErr as any)?.response?.data ?? (answerErr as any)?.message, null, 2));
        }

        try {
          const surveyListRes = await getSurveyListApi();
          const surveyId = firstSurveyId(surveyListRes.data);
          if (!surveyId) return;
          const questionsRes = await getSurveyQuestionsApi(surveyId);
          setSurveyLookup(buildSurveyLookup(questionsRes.data));
        } catch (surveyErr) {
          console.log('[RISK DETAIL SURVEY LOOKUP ERROR]', JSON.stringify((surveyErr as any)?.response?.data ?? (surveyErr as any)?.message, null, 2));
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [created, id, user]);

  // Confirmed field names from API: RiskName, CreatedAt, ExpiresOn, Status
  const answerRecord = firstRecord(answerDetail);
  const riskType =
    answerRecord?.RiskType ||
    answerRecord?.RiskName ||
    data?.RiskName ||
    data?.RiskType ||
    data?.RiskProfile ||
    type ||
    '';
  const score =
    answerRecord?.RiskScore ??
    answerRecord?.Score ??
    data?.Score ??
    data?.TotalScore ??
    data?.RiskScore ??
    data?.ClientRiskScore ??
    null;
  const createdRaw = data?.CreatedAt || data?.AddDate || created || null;
  const expiryRaw = data?.ExpiresOn || data?.ExpiryDate || expiry || null;
  const riskCategory = data?.RiskCategory || data?.Category || 'Risk Profile';
  const extractedQaList = mergeQaLists(
    mergeQaLists(extractQuestionAnswers(data), extractQuestionAnswers(answerDetail)),
    mergeQaLists(extractIdQuestionAnswers(data, surveyLookup), extractIdQuestionAnswers(answerDetail, surveyLookup)),
    cachedQaList
  );
  const qaList = extractedQaList;

  const numScore = score != null ? Number(score) : null;
  const profile = numScore != null ? profileFromScore(numScore) : profileFromLabel(riskType);
  const displayScore = numScore ?? midpointForProfile(profile);

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={21} color={Colors.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Growth Avenues Risk Profile</Text>
        <View style={styles.headerSpacer} />
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={Colors.primary} />
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>

          {/* Date row */}
          <View style={styles.dateHeaderRow}>
            <View style={styles.dateHeaderCol}>
              <Text style={styles.dateHeaderLabel}>Created Date and Time</Text>
              {SHOW_DATE_VALUES && createdRaw ? (
                <Text style={styles.dateHeaderValue}>{formatDateTime(createdRaw)}</Text>
              ) : null}
            </View>
            <View style={[styles.dateHeaderCol, { alignItems: 'flex-end' }]}>
              <Text style={styles.dateHeaderLabel}>Expiry Date and Time</Text>
              {SHOW_DATE_VALUES && expiryRaw ? (
                <Text style={styles.dateHeaderValue}>{formatDateTime(expiryRaw)}</Text>
              ) : null}
            </View>
          </View>

          {/* Gauge card */}
          <View style={styles.gaugeCard}>
            <SemiGauge score={displayScore} />
          </View>

          {/* Current score info card */}
          <View style={styles.infoCard}>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Current Risk Score:</Text>
              <Text style={styles.infoValue}>{displayScore}</Text>
            </View>
            <View style={styles.infoDivider} />
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Current Risk Profile:</Text>
              <Text style={[styles.infoValue, styles.infoValueBold]}>{riskType || profile.label}</Text>
            </View>
            <View style={styles.infoDivider} />
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Current Risk Category:</Text>
              <Text style={styles.infoValue}>{riskCategory}</Text>
            </View>
          </View>

          {/* Score range table */}
          <View style={styles.tableCard}>
            <View style={styles.tableHeader}>
              <Text style={styles.tableHeaderText}>Score</Text>
              <Text style={styles.tableHeaderText}>Risk Type</Text>
            </View>
            {SCORE_RANGES.map((r) => {
              const isActive = profile.label === r.label;
              return (
                <View key={r.label} style={[styles.tableRow, isActive && styles.tableRowActive]}>
                  <Text style={[styles.tableRangeText, isActive && { fontWeight: '700', color: Colors.textPrimary }]}>
                    {r.min} - {r.max}
                  </Text>
                  <Text style={[styles.tableLabelText, isActive && { fontWeight: '700', color: Colors.textPrimary }]}>
                    {r.label}
                  </Text>
                </View>
              );
            })}
          </View>

          {/* Q&A */}
          {qaList.length > 0 ? (
            <View style={styles.qaSection}>
              {qaList.map((qa, i) => (
                <View key={`${qa.id}-${i}`} style={styles.qaItem}>
                  <Text style={styles.qaQuestion}>Question: {i + 1} {qa.question}</Text>
                  <Text style={styles.qaAnswer}>Answer: {qa.answer}</Text>
                </View>
              ))}
            </View>
          ) : (
            <View style={styles.qaSection}>
              <Text style={styles.qaUnavailable}>Answer history is not available for this assessment.</Text>
            </View>
          )}

        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F3F3F3' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  container: { paddingBottom: 32, backgroundColor: '#F3F3F3' },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.white,
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 16,
  },
  backBtn: {
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    flex: 1,
    marginLeft: 6,
    fontSize: 14,
    fontWeight: '800',
    color: Colors.primary,
  },
  headerSpacer: { width: 28 },

  dateHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 13,
    paddingTop: 12,
    paddingBottom: 0,
  },
  dateHeaderCol: { flex: 1 },
  dateHeaderLabel: { fontSize: 11, color: Colors.textSecondary, marginBottom: 2 },
  dateHeaderValue: { fontSize: 11, color: Colors.textPrimary, fontWeight: '500' },

  gaugeCard: {
    backgroundColor: '#F3F3F3',
    paddingTop: 42,
    paddingBottom: 8,
    paddingHorizontal: 16,
    alignItems: 'center',
  },
  gaugeWrap: {
    width: GAUGE_SIZE,
    height: R + HUB_R + 10,
    alignSelf: 'center',
  },
  needlePointer: {
    position: 'absolute',
    left: NEEDLE_H,
    top: NEEDLE_H / 2 - 12,
    width: 0,
    height: 0,
    borderTopWidth: 12,
    borderBottomWidth: 12,
    borderLeftWidth: NEEDLE_H,
    borderTopColor: 'transparent',
    borderBottomColor: 'transparent',
    borderLeftColor: '#050505',
  },

  infoCard: {
    backgroundColor: Colors.white,
    marginHorizontal: 14,
    marginTop: 10,
    borderRadius: 9,
    overflow: 'hidden',
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  infoDivider: { height: 0 },
  infoLabel: { width: 142, fontSize: 12, color: '#8C8C8C' },
  infoValue: { flex: 1, fontSize: 12, color: '#111111', fontWeight: '700' },
  infoValueBold: { fontWeight: '700' },

  tableCard: {
    marginHorizontal: 14,
    marginTop: 15,
    borderRadius: 8,
    overflow: 'hidden',
    backgroundColor: Colors.white,
  },
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: '#2EAD6C',
    paddingHorizontal: 16,
    paddingVertical: 11,
  },
  tableHeaderText: {
    flex: 1,
    fontSize: 12,
    fontWeight: '700',
    color: Colors.white,
  },
  tableRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 7,
    backgroundColor: Colors.white,
  },
  tableRowActive: { backgroundColor: Colors.white },
  tableRangeText: { flex: 1, fontSize: 12, color: '#111111' },
  tableLabelText: { flex: 2, fontSize: 12, color: '#111111' },

  qaSection: {
    marginHorizontal: 14,
    marginTop: 20,
    paddingBottom: 24,
  },
  qaItem: {
    marginBottom: 20,
  },
  qaQuestion: { fontSize: 12, color: '#111111', marginBottom: 8, lineHeight: 17 },
  qaAnswer: { fontSize: 12, fontWeight: '700', color: Colors.primary, lineHeight: 17 },
  qaAnswerMuted: { color: '#8C8C8C', fontWeight: '500' },
  qaUnavailable: { fontSize: 13, color: '#8C8C8C', textAlign: 'center', lineHeight: 20 },
});
