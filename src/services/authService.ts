import { apiRequest } from './apiClient';

export const logoutUser = async (refreshToken: string) => {
  await apiRequest('/auth/logout', {
    method: 'POST',
    body: { refreshToken },
  });
};
