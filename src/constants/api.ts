import Constants from 'expo-constants';
import { Platform } from 'react-native';

const LOCAL_API_PORT = '5000';
const API_PATH = '/api/v1';
const LOCALHOST_HOSTS = ['localhost', '127.0.0.1', '0.0.0.0'];

const normalizeBaseUrl = (value?: string | null) => {
  if (!value) return null;

  const trimmedValue = value.trim();
  if (!trimmedValue) return null;

  if (LOCALHOST_HOSTS.some((host) => trimmedValue.includes(host))) {
    return null;
  }

  return trimmedValue.replace(/\/+$/, '');
};

const extractHost = (value?: string | null) => {
  if (!value) return null;

  const trimmedValue = value.trim();
  if (!trimmedValue) return null;

  const withoutProtocol = trimmedValue.replace(/^[a-z]+:\/\//i, '');
  const [host] = withoutProtocol.split(':');

  if (!host || LOCALHOST_HOSTS.includes(host)) {
    return null;
  }

  return host;
};

const getExpoHost = () => {
  const candidates = [
    Constants.expoConfig?.hostUri,
    (Constants.expoGoConfig as { debuggerHost?: string } | null)?.debuggerHost,
    Constants.linkingUri,
    Constants.experienceUrl,
  ];

  for (const candidate of candidates) {
    const host = extractHost(candidate);
    if (host) return host;
  }

  return null;
};

const getFallbackBaseUrl = () => {
  const expoHost = getExpoHost();

  if (expoHost) {
    return `http://${expoHost}:${LOCAL_API_PORT}${API_PATH}`;
  }

  if (Platform.OS === 'android') {
    return `http://10.0.2.2:${LOCAL_API_PORT}${API_PATH}`;
  }

  return `http://localhost:${LOCAL_API_PORT}${API_PATH}`;
};

const expoHost = getExpoHost();
const detectedDevBaseUrl = expoHost ? `http://${expoHost}:${LOCAL_API_PORT}${API_PATH}` : null;

export const API_BASE_URL =
  (__DEV__ ? detectedDevBaseUrl : null) ||
  normalizeBaseUrl(process.env.EXPO_PUBLIC_API_URL) ||
  getFallbackBaseUrl();
