import { API_ENDPOINTS } from "@/constants/api";
import { apiGet, apiPost } from "@/lib/api/apiClient";
import type {
  AuthResponse,
  AuthUser,
  LoginRequest,
  RefreshTokenRequest,
  RegisterCustomerRequest,
} from "@/types/auth";

export const authService = {
  login(payload: LoginRequest): Promise<AuthResponse> {
    return apiPost<LoginRequest, AuthResponse>(API_ENDPOINTS.AUTH_LOGIN, payload);
  },

  registerCustomer(payload: RegisterCustomerRequest): Promise<AuthResponse> {
    return apiPost<RegisterCustomerRequest, AuthResponse>(API_ENDPOINTS.AUTH_REGISTER, payload);
  },

  getMe(): Promise<AuthUser> {
    return apiGet<AuthUser>(API_ENDPOINTS.AUTH_ME);
  },

  refreshToken(payload: RefreshTokenRequest): Promise<AuthResponse> {
    return apiPost<RefreshTokenRequest, AuthResponse>(API_ENDPOINTS.AUTH_REFRESH, payload);
  },
};
