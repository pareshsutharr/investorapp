import { useMemo } from 'react';
import { Colors as BaseColors } from '../../constants/Colors';
import { useSettingsStore } from '../store/settingsStore';

export const lightColors = BaseColors;

export const darkColors = {
  ...BaseColors,
  primary: '#2F3338',
  primaryLight: '#3A3F45',
  green: '#35C779',
  greenDark: '#24985D',
  background: '#0F1012',
  white: '#181A1D',
  cardBg: '#181A1D',
  inputBg: '#141619',
  border: '#2A2D32',
  divider: '#24272B',
  textPrimary: '#F4F4F5',
  textSecondary: '#C2C4C7',
  textTertiary: '#8E9399',
  tabBar: '#141619',
  tabActive: '#F4F4F5',
  tabInactive: '#8E9399',
  chipActive: '#35C779',
  chipInactiveBg: '#202327',
  chipInactiveText: '#C2C4C7',
  orange: '#F0B35A',
  red: '#F87171',
  success: '#35C779',
  danger: '#F87171',
  warning: '#F0B35A',
};

export type AppColors = typeof lightColors;

export function useAppColors(): AppColors {
  const themeMode = useSettingsStore((state) => state.themeMode);
  return themeMode === 'dark' ? darkColors : lightColors;
}

export function useIsDarkMode() {
  return useSettingsStore((state) => state.themeMode === 'dark');
}

/**
 * Memoized themed stylesheet hook. Define makeStyles outside the component for best performance.
 *
 * Usage:
 *   const makeStyles = (c: AppColors) => StyleSheet.create({ container: { backgroundColor: c.white } });
 *   // inside component:
 *   const styles = useThemedStyles(makeStyles);
 */
export function useThemedStyles<T>(factory: (colors: AppColors) => T): T {
  const colors = useAppColors();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  return useMemo(() => factory(colors), [colors]);
}
