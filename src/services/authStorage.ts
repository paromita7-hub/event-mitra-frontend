import AsyncStorage from '@react-native-async-storage/async-storage';

export type StoredAuthUser = {
  id: string;
  role: 'customer' | 'organizer';
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  city?: string;
  avatar?: string;
  businessName?: string;
};

export type StoredAuthSession = {
  accessToken: string;
  refreshToken: string;
  user: StoredAuthUser;
};

const AUTH_SESSION_KEY = 'eventmitra.auth.session';

export const saveAuthSession = async (session: StoredAuthSession) => {
  await AsyncStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(session));
};

export const loadAuthSession = async (): Promise<StoredAuthSession | null> => {
  const raw = await AsyncStorage.getItem(AUTH_SESSION_KEY);
  if (!raw) return null;

  try {
    return JSON.parse(raw) as StoredAuthSession;
  } catch {
    return null;
  }
};

export const clearAuthSession = async () => {
  await AsyncStorage.removeItem(AUTH_SESSION_KEY);
};
