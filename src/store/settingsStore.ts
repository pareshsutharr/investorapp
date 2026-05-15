import { create } from 'zustand';
import * as SecureStore from 'expo-secure-store';

export type AppLanguage = 'en' | 'hi' | 'mr' | 'gu';
export type AppThemeMode = 'light' | 'dark';

interface SettingsState {
  language: AppLanguage;
  themeMode: AppThemeMode;
  isLoaded: boolean;
  loadSettings: () => Promise<void>;
  setLanguage: (language: AppLanguage) => Promise<void>;
  setThemeMode: (themeMode: AppThemeMode) => Promise<void>;
}

const SETTINGS_KEY = 'app_settings';

function isLanguage(value: unknown): value is AppLanguage {
  return value === 'en' || value === 'hi' || value === 'mr' || value === 'gu';
}

function isThemeMode(value: unknown): value is AppThemeMode {
  return value === 'light' || value === 'dark';
}

export const useSettingsStore = create<SettingsState>((set, get) => ({
  language: 'en',
  themeMode: 'light',
  isLoaded: false,

  loadSettings: async () => {
    try {
      const stored = await SecureStore.getItemAsync(SETTINGS_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        set({
          language: isLanguage(parsed.language) ? parsed.language : 'en',
          themeMode: isThemeMode(parsed.themeMode) ? parsed.themeMode : 'light',
          isLoaded: true,
        });
        return;
      }
    } catch {}
    set({ isLoaded: true });
  },

  setLanguage: async (language) => {
    const next = { language, themeMode: get().themeMode };
    await SecureStore.setItemAsync(SETTINGS_KEY, JSON.stringify(next));
    set({ language });
  },

  setThemeMode: async (themeMode) => {
    const next = { language: get().language, themeMode };
    await SecureStore.setItemAsync(SETTINGS_KEY, JSON.stringify(next));
    set({ themeMode });
  },
}));
