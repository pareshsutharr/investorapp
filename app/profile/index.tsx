import { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '../../src/store/authStore';
import { useAppColors } from '../../src/theme/appTheme';
import { TranslationKey, useTranslation } from '../../src/i18n/translations';
import { AppLanguage, AppThemeMode, useSettingsStore } from '../../src/store/settingsStore';
import { changeLanguageApi } from '../../src/api/profile';

const LANGUAGES: { code: AppLanguage; label: string }[] = [
  { code: 'en', label: 'English' },
  { code: 'hi', label: 'हिन्दी' },
  { code: 'mr', label: 'मराठी' },
  { code: 'gu', label: 'ગુજરાતી' },
];

const THEMES: { code: AppThemeMode; labelKey: 'lightMode' | 'darkMode'; icon: keyof typeof Ionicons.glyphMap }[] = [
  { code: 'light', labelKey: 'lightMode', icon: 'sunny-outline' },
  { code: 'dark', labelKey: 'darkMode', icon: 'moon-outline' },
];

const MENU_ITEMS = [
  { key: 'personalInformation', route: '/profile/personal-info' },
  { key: 'contactInformation', route: '/profile/contact-info' },
  { key: 'investmentAccount', route: '/profile/investment-account' },
  { key: 'mandate', route: '/profile/mandate' },
  { key: 'riskProfile', route: '/profile/risk-profile' },
  { key: 'rmDetails', route: '/profile/rm-details' },
  { key: 'financeReports', route: '/profile/reports' },
  { key: 'documents', route: '/profile/documents' },
  { key: 'preferences', route: '/profile/language' },
  { key: 'securityPrivacy', route: '/profile/change-password' },
  { key: 'calculators', route: '/calculators' },
  { key: 'logout', route: null },
];

export default function ProfileScreen() {
  const router = useRouter();
  const { user, logout } = useAuthStore();
  const colors = useAppColors();
  const { t } = useTranslation();
  const { language, themeMode, setLanguage, setThemeMode } = useSettingsStore();
  const [preferencesOpen, setPreferencesOpen] = useState(false);

  const handleMenuPress = (item: typeof MENU_ITEMS[0]) => {
    if (item.key === 'preferences') {
      setPreferencesOpen((open) => !open);
      return;
    }

    if (!item.route) {
      Alert.alert(t('logout'), 'Are you sure you want to logout?', [
        { text: 'Cancel', style: 'cancel' },
        { text: t('logout'), style: 'destructive', onPress: async () => { await logout(); router.replace('/(auth)/login'); } },
      ]);
    } else {
      router.push(item.route as any);
    }
  };

  const handleLanguage = async (code: AppLanguage) => {
    await setLanguage(code);
    try {
      await changeLanguageApi(code);
    } catch {}
  };

  const handleTheme = async (code: AppThemeMode) => {
    await setThemeMode(code);
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      <View style={[styles.backRow, { backgroundColor: colors.white }]}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={22} color={colors.textPrimary} />
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Avatar */}
        <View style={[styles.avatarSection, { backgroundColor: colors.white }]}>
          <View style={styles.avatarWrapper}>
            <View style={[styles.avatar, { backgroundColor: colors.primary }]}>
              <Text style={[styles.avatarText, { color: '#FFFFFF' }]}>{user?.initials || 'PS'}</Text>
            </View>
            <TouchableOpacity style={[styles.editIcon, { backgroundColor: colors.green }]}>
              <Ionicons name="pencil" size={12} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
          <Text style={[styles.userName, { color: colors.textPrimary }]}>{user?.name || 'Paresh Suthar'}</Text>
        </View>

        {/* Menu */}
        <View style={[styles.menuList, { backgroundColor: colors.white }]}>
          {MENU_ITEMS.map((item) => {
            const isPreferences = item.key === 'preferences';
            return (
              <View key={item.key}>
                <TouchableOpacity
                  style={[styles.menuItem, { borderBottomColor: colors.divider }]}
                  onPress={() => handleMenuPress(item)}
                >
                  <Text style={[styles.menuLabel, { color: item.key === 'logout' ? colors.red : colors.textPrimary }]}>
                    {t(item.key as TranslationKey).toUpperCase()}
                  </Text>
                  <Ionicons
                    name={isPreferences && preferencesOpen ? 'chevron-up' : 'chevron-forward'}
                    size={18}
                    color={colors.textTertiary}
                  />
                </TouchableOpacity>

                {isPreferences && preferencesOpen && (
                  <View style={[styles.preferencePanel, { backgroundColor: colors.background, borderBottomColor: colors.divider }]}>
                    <View style={styles.preferenceBlock}>
                      <Text style={[styles.preferenceTitle, { color: colors.textTertiary }]}>{t('appLanguage')}</Text>
                      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
                        {LANGUAGES.map((lang) => {
                          const active = language === lang.code;
                          return (
                            <TouchableOpacity
                              key={lang.code}
                              style={[
                                styles.preferenceChip,
                                {
                                  backgroundColor: active ? colors.green : colors.white,
                                  borderColor: active ? colors.green : colors.border,
                                },
                              ]}
                              onPress={() => handleLanguage(lang.code)}
                              activeOpacity={0.85}
                            >
                              <Text style={[styles.preferenceChipText, { color: active ? '#FFFFFF' : colors.textPrimary }]}>
                                {lang.label}
                              </Text>
                            </TouchableOpacity>
                          );
                        })}
                      </ScrollView>
                    </View>

                    <View style={styles.preferenceBlock}>
                      <Text style={[styles.preferenceTitle, { color: colors.textTertiary }]}>{t('appearance')}</Text>
                      <View style={styles.themeRow}>
                        {THEMES.map((theme) => {
                          const active = themeMode === theme.code;
                          return (
                            <TouchableOpacity
                              key={theme.code}
                              style={[
                                styles.themeOption,
                                {
                                  backgroundColor: active ? colors.green : colors.white,
                                  borderColor: active ? colors.green : colors.border,
                                },
                              ]}
                              onPress={() => handleTheme(theme.code)}
                              activeOpacity={0.85}
                            >
                              <Ionicons name={theme.icon} size={18} color={active ? '#FFFFFF' : colors.textPrimary} />
                              <Text style={[styles.themeOptionText, { color: active ? '#FFFFFF' : colors.textPrimary }]}>
                                {t(theme.labelKey)}
                              </Text>
                            </TouchableOpacity>
                          );
                        })}
                      </View>
                    </View>

                    <TouchableOpacity style={styles.openPreferenceLink} onPress={() => router.push('/profile/language')}>
                      <Text style={[styles.openPreferenceText, { color: colors.green }]}>Open full preferences</Text>
                      <Ionicons name="open-outline" size={16} color={colors.green} />
                    </TouchableOpacity>
                  </View>
                )}
              </View>
            );
          })}
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Image source={require('../../assets/images/icon.png')} style={styles.footerLogo} resizeMode="contain" />
          <Text style={[styles.footerText, { color: colors.textSecondary }]}>Valuation as on date : 02-May-2026</Text>
          <Text style={[styles.footerVersion, { color: colors.textTertiary }]}>App Version: 1.0.32</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  backRow: { paddingHorizontal: 16, paddingVertical: 12 },
  avatarSection: { alignItems: 'center', paddingVertical: 24, marginBottom: 16 },
  avatarWrapper: { position: 'relative', marginBottom: 12 },
  avatar: { width: 80, height: 80, borderRadius: 40, alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontSize: 28, fontWeight: '700' },
  editIcon: { position: 'absolute', bottom: 0, right: 0, width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  userName: { fontSize: 18, fontWeight: '700' },
  menuList: { marginHorizontal: 0 },
  menuItem: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingVertical: 18, borderBottomWidth: 1 },
  menuLabel: { fontSize: 14, fontWeight: '600', letterSpacing: 0.3 },
  preferencePanel: { padding: 16, borderBottomWidth: 1 },
  preferenceBlock: { marginBottom: 16 },
  preferenceTitle: { fontSize: 11, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 10 },
  chipRow: { gap: 8 },
  preferenceChip: { height: 38, paddingHorizontal: 14, borderRadius: 8, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  preferenceChipText: { fontSize: 13, fontWeight: '800' },
  themeRow: { flexDirection: 'row', gap: 10 },
  themeOption: { flex: 1, minHeight: 44, borderRadius: 8, borderWidth: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  themeOptionText: { fontSize: 13, fontWeight: '800' },
  openPreferenceLink: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingTop: 2 },
  openPreferenceText: { fontSize: 13, fontWeight: '800' },
  footer: { alignItems: 'center', paddingVertical: 24 },
  footerLogo: { width: 60, height: 40, marginBottom: 8 },
  footerText: { fontSize: 12, marginBottom: 2 },
  footerVersion: { fontSize: 11 },
});
