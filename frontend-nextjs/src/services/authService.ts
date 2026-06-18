import { apiPost, apiGet } from '@/lib/api/apiClient';
import { API_ROUTES } from '@/constants/api';
import { ApiResponse } from '@/types/api';
import { AuthResponse, AuthUser } from '@/types/auth';
import { setAuthTokens, clearAuthTokens } from '@/lib/auth/authStorage';
import { notifyAuthChange } from '@/hooks/useAuth';

export const authService = {
  async registerCustomer(payload: unknown): Promise<ApiResponse<AuthResponse>> {
    const response = await apiPost<unknown, ApiResponse<AuthResponse>>(API_ROUTES.AUTH_REGISTER, payload);
    if (response.success && response.data) {
      setAuthTokens(response.data.accessToken, response.data.refreshToken);
      notifyAuthChange();
    }
    return response;
  },

  async login(payload: unknown): Promise<ApiResponse<AuthResponse>> {
    const response = await apiPost<unknown, ApiResponse<AuthResponse>>(API_ROUTES.AUTH_LOGIN, payload);
    if (response.success && response.data) {
      setAuthTokens(response.data.accessToken, response.data.refreshToken);
      notifyAuthChange();
    }
    return response;
  },

  async getMe(): Promise<ApiResponse<AuthUser>> {
    return apiGet<ApiResponse<AuthUser>>(API_ROUTES.AUTH_ME);
  },

  async refreshToken(payload: { refreshToken: string }): Promise<ApiResponse<AuthResponse>> {
    const response = await apiPost<unknown, ApiResponse<AuthResponse>>(API_ROUTES.AUTH_REFRESH, payload);
    if (response.success && response.data) {
      setAuthTokens(response.data.accessToken, response.data.refreshToken);
      notifyAuthChange();
    }
    return response;
  },

  logout(): void {
    clearAuthTokens();
    notifyAuthChange();
  },
};
