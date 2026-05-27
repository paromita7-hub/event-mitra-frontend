import { apiRequest } from './apiClient';

export type AppStatus = {
  maintenanceMode: boolean;
  appVersion: string;
  platformName?: string;
};

export const getAppStatus = async (): Promise<AppStatus> => {
  const res = await apiRequest<AppStatus>('/status', { requiresAuth: false });
  return res.data;
};
