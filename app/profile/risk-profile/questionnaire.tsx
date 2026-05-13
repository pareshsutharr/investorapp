import { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  ActivityIndicator, Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as SecureStore from 'expo-secure-store';
import { Colors } from '../../../constants/Colors';
import {
  getRiskProfileListApi,
  getSurveyQuestionsApi,
  submitRiskProfileApi,
  getSurveyListApi,
} from '../../../src/api/profile';
import { useAuthStore } from '../../../src/store/authStore';
import { getEffectiveClientId, getEffectiveSiteMemberId, hasStaleClientId } from '../../../src/utils/client';

interface Option {
  optionId: number;
  text: string;
  score: number;
}

interface Question {
  questionId: number;
  text: string;
  options: Option[];
}


function parseQuestions(data: any): Question[] {
  console.log('[SURVEY QUESTIONS RAW]', JSON.stringify(data, null, 2));
  let raw: any[] = [];
  if (Array.isArray(data)) raw = data;
  else if (data?.SurveyQuestions) raw = data.SurveyQuestions;
  else if (data?.Questions) raw = data.Questions;
  else if (data?.QuestionList) raw = data.QuestionList;
  else if (data?.Data?.Model) raw = Array.isArray(data.Data.Model) ? data.Data.Model : [data.Data.Model];
  else if (data?.Data?.Questions) raw = data.Data.Questions;
  else if (data?.Data) raw = Array.isArray(data.Data) ? data.Data : [];
  else if (data?.data) raw = Array.isArray(data.data) ? data.data : [];

  return raw.map((q: any, qi: number): Question => {
    // API returns: ID (question ID), Question (text), Answers (options array)
    const questionId =
      q.ID ?? q.Id ?? q.id ??
      q.SurveyQuestionId ?? q.QuestionId ?? q.questionId ?? qi + 1;
    const text =
      q.Question ?? q.SurveyQuestion ?? q.QuestionText ?? q.questionText ??
      q.QuestionName ?? q.QuestionTitle ?? q.Questions ??
      q.Ques ?? q.Text ?? q.text ?? `Question ${qi + 1}`;

    let options: Option[] = [];

    // API returns answers under 'Answers' key; each answer: { ID, Answer, Score }
    const optArr: any[] | undefined =
      q.Answers ?? q.SurveyAnswers ?? q.SurveyOptions ?? q.SurveyQuestionOptions ??
      q.Options ?? q.options ?? q.OptionList ?? q.AnswerOptions ?? q.Choices;

    if (Array.isArray(optArr) && optArr.length > 0) {
      const first = optArr[0];
      if (typeof first === 'string') {
        options = (optArr as string[]).map((o, i) => ({
          optionId: i + 1,
          text: o,
          score: (i + 1) * Math.ceil(100 / optArr.length),
        }));
      } else {
        options = optArr.map((o: any, i: number) => ({
          // API returns: ID (answer ID), Answer (text), Score
          optionId:
            o.ID ?? o.Id ?? o.id ??
            o.SurveyOptionId ?? o.OptionId ?? o.optionId ??
            o.AnswerId ?? i + 1,
          text:
            o.Answer ?? o.SurveyOption ?? o.OptionText ?? o.optionText ??
            o.OptionName ?? o.AnswerText ??
            o.Text ?? o.text ?? o.Option ?? `Option ${i + 1}`,
          score: o.Score ?? o.score ?? o.OptionScore ?? o.AnswerScore ?? (i + 1) * 10,
        }));
      }
    } else if (q.OptionA ?? q.Opt1 ?? q.Ans1) {
      // Flat fields: OptionA/OptionB or Opt1/Opt2 or Ans1/Ans2
      const flat = [
        { text: q.OptionA ?? q.Opt1 ?? q.Ans1, id: q.OptionAId ?? q.Opt1Id ?? 1, score: q.OptionAScore ?? q.Opt1Score ?? q.Ans1Score ?? 20 },
        { text: q.OptionB ?? q.Opt2 ?? q.Ans2, id: q.OptionBId ?? q.Opt2Id ?? 2, score: q.OptionBScore ?? q.Opt2Score ?? q.Ans2Score ?? 40 },
        { text: q.OptionC ?? q.Opt3 ?? q.Ans3, id: q.OptionCId ?? q.Opt3Id ?? 3, score: q.OptionCScore ?? q.Opt3Score ?? q.Ans3Score ?? 60 },
        { text: q.OptionD ?? q.Opt4 ?? q.Ans4, id: q.OptionDId ?? q.Opt4Id ?? 4, score: q.OptionDScore ?? q.Opt4Score ?? q.Ans4Score ?? 80 },
      ].filter(o => !!o.text);
      options = flat.map(o => ({ optionId: o.id, text: o.text, score: o.score }));
    }

    return { questionId, text, options };
  });
}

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

function latestProfileId(items: any[], riskName: string): string {
  const matches = items.filter((item) => String(item.RiskName ?? item.RiskType ?? '') === riskName);
  const sorted = (matches.length ? matches : items).sort((a, b) => {
    const aTime = new Date(a.CreatedAt ?? a.AddDate ?? 0).getTime();
    const bTime = new Date(b.CreatedAt ?? b.AddDate ?? 0).getTime();
    return bTime - aTime;
  });
  const latest = sorted[0];
  return latest ? String(latest.ID ?? latest.Id ?? latest.RiskProfileId ?? '') : '';
}

function scoreToProfile(score: number): { label: string; color: string } {
  if (score <= 45) return { label: 'Conservative', color: '#27AE60' };
  if (score <= 60) return { label: 'Moderately Conservative', color: '#2ECC71' };
  if (score <= 75) return { label: 'Balanced', color: '#F1C40F' };
  if (score <= 85) return { label: 'Moderately Balanced', color: '#E67E22' };
  return { label: 'Aggressive', color: '#E74C3C' };
}

type Phase = 'loading' | 'questions' | 'result';

export default function RiskQuestionnaireScreen() {
  const router = useRouter();
  const { user } = useAuthStore();

  const [phase, setPhase] = useState<Phase>('loading');
  const [activeSurveyId, setActiveSurveyId] = useState<number>(1);

  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, Option>>({});
  const [selected, setSelected] = useState<Option | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [totalScore, setTotalScore] = useState(0);
  const [submitError, setSubmitError] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        // Step 1: get the correct SurveyID from the survey list
        let surveyId = 1;
        try {
          const surveyListRes = await getSurveyListApi();
          console.log('[SURVEY LIST RAW]', JSON.stringify(surveyListRes.data, null, 2));
          const surveyListData = surveyListRes.data;
          const items: any[] =
            Array.isArray(surveyListData?.Model) ? surveyListData.Model :
            Array.isArray(surveyListData) ? surveyListData :
            Array.isArray(surveyListData?.Data?.Model) ? surveyListData.Data.Model :
            Array.isArray(surveyListData?.Data) ? surveyListData.Data :
            [];
          const first = items[0];
          const fetchedId = first?.SurveyID ?? first?.SurveyId ?? first?.surveyId ?? first?.ID ?? first?.Id;
          if (fetchedId) {
            surveyId = Number(fetchedId);
            setActiveSurveyId(surveyId);
          }
        } catch (surveyErr: any) {
          console.log('[SURVEY LIST ERROR]', surveyErr?.response?.status, JSON.stringify(surveyErr?.response?.data ?? surveyErr?.message, null, 2));
          // Fall through with default surveyId
        }

        // Step 2: load questions using the resolved surveyId
        const qRes = await getSurveyQuestionsApi(surveyId);
        console.log('[SURVEY QUESTIONS RAW]', JSON.stringify(qRes.data, null, 2));
        const parsed = parseQuestions(qRes.data);
        if (parsed.length === 0) {
          Alert.alert('Error', 'No questions found. Please try again later.', [
            { text: 'OK', onPress: () => router.back() },
          ]);
          return;
        }
        setQuestions(parsed);
        setPhase('questions');
      } catch (err: any) {
        console.log('[SURVEY QUESTIONS ERROR]', err?.response?.status, JSON.stringify(err?.response?.data ?? err?.message, null, 2));
        Alert.alert('Error', 'Failed to load questions. Please try again.', [
          { text: 'OK', onPress: () => router.back() },
        ]);
      }
    };
    load();
  }, [router]);

  const handleSelect = (opt: Option) => setSelected(opt);

  const handleNext = async () => {
    if (!selected || !questions[currentIndex]) return;

    const q = questions[currentIndex];
    const newAnswers = { ...answers, [q.questionId]: selected };
    setAnswers(newAnswers);

    const isLast = currentIndex === questions.length - 1;
    if (!isLast) {
      setCurrentIndex(i => i + 1);
      const nextQ = questions[currentIndex + 1];
      setSelected(newAnswers[nextQ?.questionId] ?? null);
      return;
    }

    // Last question — calculate score and submit
    const rawScore = Object.values(newAnswers).reduce((sum, o) => sum + o.score, 0);
    // Map raw score to 0-100 range based on actual min/max possible
    const maxPossible = questions.reduce((sum, qItem) => {
      const maxOpt = Math.max(...qItem.options.map(o => o.score), 1);
      return sum + maxOpt;
    }, 0);
    const minPossible = questions.reduce((sum, qItem) => {
      const minOpt = Math.min(...qItem.options.map(o => o.score));
      return sum + minOpt;
    }, 0);
    const normalized = Math.round(
      ((rawScore - minPossible) / Math.max(maxPossible - minPossible, 1)) * 80 + 20
    );
    const finalScore = Math.min(Math.max(normalized, 20), 100);
    const finalProfile = scoreToProfile(finalScore);
    setTotalScore(finalScore);

    setSubmitting(true);
    setPhase('result');

    try {
      const clientId = getEffectiveClientId(user);
      if (!clientId || hasStaleClientId(user)) {
        setSubmitError('Please log out and log in again before saving your risk profile.');
        return;
      }

      // Build cache payload before submission so it's ready immediately after
      const cachePayload = questions.map((qItem, index) => {
        const ans = newAnswers[qItem.questionId];
        return {
          id: String(qItem.questionId ?? index),
          questionId: qItem.questionId,
          answerId: ans?.optionId,
          question: qItem.text,
          answer: ans?.text ?? '',
        };
      });

      await submitRiskProfileApi({
        clientId,
        siteMemberId: getEffectiveSiteMemberId(user),
        userName: user?.userName,
        surveyId: activeSurveyId,
        riskName: finalProfile.label,
        totalScore: finalScore,
        answers: questions.map((qItem) => {
          const ans = newAnswers[qItem.questionId];
          return {
            questionId: qItem.questionId,
            optionId: ans?.optionId ?? 1,
            score: ans?.score ?? 0,
          };
        }),
      });

      try {
        // Always save with '_latest' key immediately — reliable fallback for detail screen
        await SecureStore.setItemAsync(
          `risk_profile_answers_${clientId}_latest`,
          JSON.stringify(cachePayload)
        );

        // Also save with the specific profile ID key for older profile lookup
        const listRes = await getRiskProfileListApi(clientId);
        const profileId = latestProfileId(parseProfileList(listRes.data), finalProfile.label);
        if (profileId) {
          await SecureStore.setItemAsync(
            `risk_profile_answers_${clientId}_${profileId}`,
            JSON.stringify(cachePayload)
          );
        }
      } catch (cacheErr) {
        console.log('[RISK ANSWER CACHE ERROR]', JSON.stringify((cacheErr as any)?.message ?? cacheErr, null, 2));
      }
    } catch (err) {
      const error = err as any;
      console.log(
        '[SURVEY SUBMIT ERROR]',
        error?.response?.status,
        JSON.stringify(error?.response?.data ?? error?.message, null, 2)
      );
      setSubmitError('Could not save to server, but your result is shown below.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleBack = () => {
    if (currentIndex === 0) { router.back(); return; }
    const prevQ = questions[currentIndex - 1];
    setCurrentIndex(i => i - 1);
    setSelected(answers[prevQ?.questionId] ?? null);
  };

  const question = questions[currentIndex];
  const isLast = currentIndex === questions.length - 1;
  const progress = questions.length > 0 ? (currentIndex / questions.length) * 100 : 0;
  const resultProfile = scoreToProfile(totalScore);

  // ── Loading ──────────────────────────────────────────────────
  if (phase === 'loading') {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.center}>
          <ActivityIndicator size="large" color={Colors.primary} />
          <Text style={styles.loadingText}>Loading questions...</Text>
        </View>
      </SafeAreaView>
    );
  }

  // ── Phase: Result ─────────────────────────────────────────────
  if (phase === 'result') {
    return (
      <SafeAreaView style={styles.safe}>
        <ScrollView contentContainerStyle={styles.resultContainer} showsVerticalScrollIndicator={false}>
          {submitting && (
            <View style={styles.savingRow}>
              <ActivityIndicator size="small" color={Colors.primary} />
              <Text style={styles.savingText}>Saving your profile...</Text>
            </View>
          )}
          {!!submitError && (
            <View style={styles.errorBanner}>
              <Ionicons name="warning-outline" size={14} color={Colors.orange} />
              <Text style={styles.errorBannerText}>{submitError}</Text>
            </View>
          )}

          <View style={[styles.resultHero, { backgroundColor: resultProfile.color }]}>
            <Ionicons name="analytics" size={56} color={Colors.white} style={{ marginBottom: 12 }} />
            <Text style={styles.resultLabel}>Your Risk Profile</Text>
            <Text style={styles.resultType}>{resultProfile.label}</Text>
            <Text style={styles.resultScore}>Score: {totalScore}</Text>
          </View>

          {/* Score range table */}
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Score Breakdown</Text>
            {[
              { min: 20, max: 45, label: 'Conservative', color: '#27AE60' },
              { min: 46, max: 60, label: 'Moderately Conservative', color: '#2ECC71' },
              { min: 61, max: 75, label: 'Balanced', color: '#F1C40F' },
              { min: 76, max: 85, label: 'Moderately Balanced', color: '#E67E22' },
              { min: 86, max: 100, label: 'Aggressive', color: '#E74C3C' },
            ].map((r) => {
              const active = resultProfile.label === r.label;
              return (
                <View key={r.label} style={[styles.rangeRow, active && { backgroundColor: r.color + '18', borderRadius: 8 }]}>
                  <View style={[styles.rangeDot, { backgroundColor: r.color }]} />
                  <Text style={styles.rangeNum}>{r.min}–{r.max}</Text>
                  <Text style={[styles.rangeLabel, active && { color: r.color, fontWeight: '700' }]}>{r.label}</Text>
                  {active && <Ionicons name="checkmark-circle" size={16} color={r.color} />}
                </View>
              );
            })}
          </View>

          {/* Answer summary */}
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Your Answers</Text>
            {questions.map((q, i) => {
              const ans = answers[q.questionId];
              return (
                <View key={q.questionId} style={styles.answerRow}>
                  <Text style={styles.answerQ}>Q{i + 1}. {q.text}</Text>
                  <Text style={styles.answerA}>{ans?.text ?? '—'}</Text>
                </View>
              );
            })}
          </View>

          <TouchableOpacity
            style={[styles.doneBtn, { backgroundColor: resultProfile.color }]}
            onPress={() => router.replace('/profile/risk-profile')}
            activeOpacity={0.85}
          >
            <Text style={styles.doneBtnText}>View My Profiles</Text>
            <Ionicons name="arrow-forward" size={18} color={Colors.white} />
          </TouchableOpacity>
        </ScrollView>
      </SafeAreaView>
    );
  }

  // ── Phase: Questions ──────────────────────────────────────────
  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <TouchableOpacity onPress={handleBack} hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}>
          <Ionicons name="arrow-back" size={22} color={Colors.primary} />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>Risk Assessment</Text>
          <Text style={styles.headerSub}>{currentIndex + 1} of {questions.length}</Text>
        </View>
        <View style={{ width: 32 }} />
      </View>

      <View style={styles.progressBg}>
        <View style={[styles.progressFill, { width: `${progress}%` as any }]} />
      </View>

      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        <View style={styles.questionCard}>
          <View style={styles.questionNumBadge}>
            <Text style={styles.questionNum}>Q{currentIndex + 1}</Text>
          </View>
          <Text style={styles.questionText}>{question?.text}</Text>
        </View>

        {question?.options.map((opt) => {
          const isSelected = selected?.optionId === opt.optionId;
          return (
            <TouchableOpacity
              key={opt.optionId}
              style={[styles.option, isSelected && styles.optionSelected]}
              onPress={() => handleSelect(opt)}
              activeOpacity={0.8}
            >
              <View style={[styles.optionRadio, isSelected && styles.optionRadioSelected]}>
                {isSelected && <View style={styles.optionRadioDot} />}
              </View>
              <Text style={[styles.optionText, isSelected && styles.optionTextSelected]}>
                {opt.text}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity
          style={[styles.nextBtn, !selected && styles.nextBtnDisabled]}
          onPress={handleNext}
          disabled={!selected}
          activeOpacity={0.85}
        >
          <Text style={styles.nextBtnText}>{isLast ? 'Submit' : 'Next'}</Text>
          <Ionicons name={isLast ? 'checkmark-circle' : 'arrow-forward'} size={20} color={Colors.white} />
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 },
  loadingText: { fontSize: 14, color: Colors.textSecondary },

  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 14 },
  headerCenter: { flex: 1, alignItems: 'center' },
  headerTitle: { fontSize: 16, fontWeight: '700', color: Colors.primary },
  headerSub: { fontSize: 12, color: Colors.textSecondary, marginTop: 1 },

  progressBg: { height: 4, backgroundColor: Colors.divider, marginHorizontal: 16, borderRadius: 2 },
  progressFill: { height: 4, backgroundColor: Colors.primary, borderRadius: 2 },

  container: { padding: 20, paddingBottom: 16 },
  footer: { padding: 16, paddingBottom: 28 },

  // Questions
  questionCard: { backgroundColor: Colors.white, borderRadius: 16, padding: 20, marginBottom: 14, marginTop: 4 },
  questionNumBadge: { backgroundColor: Colors.primary + '18', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20, alignSelf: 'flex-start', marginBottom: 12 },
  questionNum: { fontSize: 12, fontWeight: '700', color: Colors.primary },
  questionText: { fontSize: 17, fontWeight: '700', color: Colors.textPrimary, lineHeight: 26 },
  option: { flexDirection: 'row', alignItems: 'center', gap: 14, backgroundColor: Colors.white, borderRadius: 14, padding: 16, marginBottom: 10, borderWidth: 2, borderColor: 'transparent' },
  optionSelected: { borderColor: Colors.primary, backgroundColor: Colors.primary + '08' },
  optionRadio: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: Colors.divider, alignItems: 'center', justifyContent: 'center' },
  optionRadioSelected: { borderColor: Colors.primary },
  optionRadioDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: Colors.primary },
  optionText: { flex: 1, fontSize: 14, color: Colors.textSecondary, lineHeight: 20 },
  optionTextSelected: { color: Colors.textPrimary, fontWeight: '600' },
  nextBtn: { backgroundColor: Colors.primary, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, padding: 16, borderRadius: 14 },
  nextBtnDisabled: { backgroundColor: Colors.primary + '55' },
  nextBtnText: { fontSize: 16, fontWeight: '700', color: Colors.white },

  // Result
  resultContainer: { padding: 20, paddingBottom: 40 },
  savingRow: { flexDirection: 'row', alignItems: 'center', gap: 8, justifyContent: 'center', marginBottom: 10 },
  savingText: { fontSize: 13, color: Colors.textSecondary },
  errorBanner: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: Colors.orange + '18', borderRadius: 8, padding: 12, marginBottom: 14 },
  errorBannerText: { fontSize: 12, color: Colors.orange, flex: 1 },
  resultHero: { borderRadius: 24, padding: 36, alignItems: 'center', marginBottom: 16 },
  resultLabel: { fontSize: 13, color: 'rgba(255,255,255,0.75)', marginBottom: 6, letterSpacing: 0.5 },
  resultType: { fontSize: 30, fontWeight: '800', color: Colors.white, textTransform: 'capitalize', marginBottom: 4 },
  resultScore: { fontSize: 14, color: 'rgba(255,255,255,0.75)' },
  card: { backgroundColor: Colors.white, borderRadius: 14, padding: 18, marginBottom: 14 },
  sectionTitle: { fontSize: 12, fontWeight: '700', color: Colors.textTertiary, marginBottom: 14, textTransform: 'uppercase', letterSpacing: 0.8 },
  rangeRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 8, paddingHorizontal: 4 },
  rangeDot: { width: 10, height: 10, borderRadius: 5 },
  rangeNum: { width: 56, fontSize: 12, color: Colors.textSecondary },
  rangeLabel: { flex: 1, fontSize: 13, color: Colors.textPrimary },
  answerRow: { paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: Colors.divider },
  answerQ: { fontSize: 12, color: Colors.textSecondary, marginBottom: 4 },
  answerA: { fontSize: 14, fontWeight: '600', color: Colors.textPrimary },
  doneBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, padding: 16, borderRadius: 14, marginTop: 4 },
  doneBtnText: { fontSize: 16, fontWeight: '700', color: Colors.white },
});
