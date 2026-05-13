import { create } from 'zustand';
import * as SecureStore from 'expo-secure-store';

export interface User {
  userId: string;       // loginUser.UserId  — internal user account ID
  clientId: string;     // loginUser.ClientId — numeric client ID (13 in CDB-792-13)
  siteMemberId?: string; // loginUser.SiteMemberId / AddUser — required by risk profile APIs
  clientCode: string;   // loginUser.ClientCode / UCC — exchange/SEBI code
  userName: string;     // loginUser.UserName — e.g. "CDB-792-13"
  name: string;
  email: string;
  initials: string;
  profilePhoto?: string;
}

interface AuthState {
  token: string | null;
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  setAuth: (token: string, user: User) => Promise<void>;
  logout: () => Promise<void>;
  loadStoredAuth: () => Promise<void>;
}

function clientIdFromUserName(userName?: string): string {
  if (!userName?.includes('-')) return '';
  return userName.split('-').pop() ?? '';
}

export const useAuthStore = create<AuthState>((set) => ({
  token: null,
  user: null,
  isAuthenticated: false,
  isLoading: true,

  setAuth: async (token, user) => {
    await SecureStore.setItemAsync('auth_token', token);
    await SecureStore.setItemAsync('user_data', JSON.stringify(user));
    set({ token, user, isAuthenticated: true });
  },

  logout: async () => {
    await SecureStore.deleteItemAsync('auth_token');
    await SecureStore.deleteItemAsync('user_data');
    set({ token: null, user: null, isAuthenticated: false });
  },

  loadStoredAuth: async () => {
    try {
      const token = await SecureStore.getItemAsync('auth_token');
      const userData = await SecureStore.getItemAsync('user_data');
      if (token && userData) {
        const user: User = JSON.parse(userData);

        const userNameClientId = clientIdFromUserName(user.userName);

        // Migration: older builds stored JWT user id as clientId. Prefer CDB-{SiteId}-{ClientId}.
        if (userNameClientId && (!user.clientId || user.clientId === user.userId)) {
          user.clientId = userNameClientId;
        }
        // Persist the migrated value so next load doesn't need to recalculate
        await SecureStore.setItemAsync('user_data', JSON.stringify(user));

        set({ token, user, isAuthenticated: true, isLoading: false });
      } else {
        set({ isLoading: false });
      }
    } catch {
      set({ isLoading: false });
    }
  },
}));
