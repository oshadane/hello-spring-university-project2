export type UserRole = 'OWNER' | 'STOCK_MANAGER' | 'CUSTOMER';

export interface AuthUser {
  id: string;
  fullName: string;
  email: string;
  phone?: string | null;
  role: UserRole;
  emailVerifiedAt?: string | null;
  lastLoginAt?: string | null;
  isActive?: boolean;
  createdAt?: string | null;
  updatedAt?: string | null;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken?: string;
  user: AuthUser;
}

export interface UpdateCurrentUserRequest {
  fullName: string;
  phone?: string | null;
}
