import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import ScreenHeader from '../../src/components/common/ScreenHeader';
import { changeLanguageApi } from '../../src/api/profile';
import { AppLanguage, AppThemeMode, useSettingsStore } from '../../src/store/settingsStore';
import { useAppColors } from '../../src/theme/appTheme';
import { useTranslation } from '../../src/i18n/translations';

const LANGUAGES: { code: AppLanguage; label: string; native: string }[] = [
  { code: 'en', label: 'English', native: 'English' },
  { code: 'hi', label: 'Hindi', native: 'हिन्दी' },
  { code: 'mr', label: 'Marathi', native: 'मराठी' },
  { code: 'gu', label: 'Gujarati', native: 'ગુજરાતી' },
];

const THEMES: { code: AppThemeMode; icon: keyof typeof Ionicons.glyphMap; labelKey: 'lightMode' | 'darkMode' }[] = [
  { code: 'light', icon: 'sunny-outline', labelKey: 'lightMode' },
  { code: 'dark', icon: 'moon-outline', labelKey: 'darkMode' },
];

export default function LanguageScreen() {
  const colors = useAppColors();
  const { t } = useTranslation();
  const { language, themeMode, setLanguage, setThemeMode } = useSettingsStore();

  const handleSelectLanguage = async (code: AppLanguage) => {
    await setLanguage(code);
    try {
      await changeLanguageApi(code);
    } catch {}
    Alert.alert(t('languageChanged'), LANGUAGES.find((item) => item.code === code)?.label || code);
  };

  const handleTheme = async (code: AppThemeMode) => {
    await setThemeMode(code);
    Alert.alert(t('themeChanged'), code === 'dark' ? t('darkMode') : t('lightMode'));
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      <ScreenHeader title={t('preferences')} />

      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        <View style={[styles.hero, { backgroundColor: colors.white, borderColor: colors.border }]}>
          <View style={[styles.heroIcon, { backgroundColor: colors.green + '18' }]}>
            <Ionicons name="options-outline" size={28} color={colors.green} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.heroTitle, { color: colors.textPrimary }]}>{t('preferences')}</Text>
            <Text style={[styles.heroSub, { color: colors.textSecondary }]}>
              {LANGUAGES.find((item) => item.code === language)?.label} · {themeMode === 'dark' ? t('darkMode') : t('lightMode')}
            </Text>
          </View>
        </View>

        <Text style={[styles.sectionTitle, { color: colors.textTertiary }]}>{t('appLanguage')}</Text>
        <View style={[styles.card, { backgroundColor: colors.white, borderColor: colors.border }]}>
          {LANGUAGES.map((lang) => {
            const active = language === lang.code;
            return (
              <TouchableOpacity
                key={lang.code}
                style={[styles.row, { borderBottomColor: colors.divider }]}
                onPress={() => handleSelectLanguage(lang.code)}
                activeOpacity={0.85}
              >
                <View style={[styles.radio, { borderColor: active ? colors.green : colors.border }]}>
                  {active && <View style={[styles.radioDot, { backgroundColor: colors.green }]} />}
                </View>
                <View style={styles.langInfo}>
                  <Text style={[styles.langNative, { color: colors.textPrimary }]}>{lang.native}</Text>
                  <Text style={[styles.langLabel, { color: colors.textSecondary }]}>{lang.label}</Text>
                </View>
                {active && <Ionicons name="checkmark-circle" size={20} color={colors.green} />}
              </TouchableOpacity>
            );
          })}
        </View>

        <Text style={[styles.sectionTitle, { color: colors.textTertiary }]}>{t('appearance')}</Text>
        <View style={styles.themeGrid}>
          {THEMES.map((theme) => {
            const active = themeMode === theme.code;
            return (
              <TouchableOpacity
                key={theme.code}
                style={[
                  styles.themeCard,
                  {
                    backgroundColor: active ? colors.green : colors.white,
                    borderColor: active ? colors.green : colors.border,
                  },
                ]}
                onPress={() => handleTheme(theme.code)}
                activeOpacity={0.85}
              >
                <Ionicons name={theme.icon} size={24} color={active ? '#FFFFFF' : colors.textPrimary} />
                <Text style={[styles.themeText, { color: active ? '#FFFFFF' : colors.textPrimary }]}>
                  {t(theme.labelKey)}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  container: { padding: 16, paddingBottom: 28 },
  hero: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderRadius: 10, padding: 16, marginBottom: 20 },
  heroIcon: { width: 54, height: 54, borderRadius: 10, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  heroTitle: { fontSize: 18, fontWeight: '800' },
  heroSub: { fontSize: 13, marginTop: 4 },
  sectionTitle: { fontSize: 12, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 10 },
  card: { borderWidth: 1, borderRadius: 10, overflow: 'hidden', marginBottom: 22 },
  row: { flexDirection: 'row', alignItems: 'center', padding: 16, borderBottomWidth: 1 },
  radio: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, alignItems: 'center', justifyContent: 'center', marginRight: 14 },
  radioDot: { width: 10, height: 10, borderRadius: 5 },
  langInfo: { flex: 1 },
  langNative: { fontSize: 15, fontWeight: '700' },
  langLabel: { fontSize: 12, marginTop: 2 },
  themeGrid: { flexDirection: 'row', gap: 12 },
  themeCard: { flex: 1, minHeight: 92, borderWidth: 1, borderRadius: 10, alignItems: 'center', justifyContent: 'center', gap: 8 },
  themeText: { fontSize: 14, fontWeight: '800' },
});
