import { clearAuthTokens, getAccessToken, getRefreshToken, setAuthTokens } from '../auth/authStorage';
import { API_ROUTES } from '@/constants/api';
import { ApiErrorResponse } from '@/types/api';
import { AuthResponse } from '@/types/auth';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8080/api';

class ApiClientError extends Error {
  public status: number;
  public data: ApiErrorResponse | unknown;

  constructor(message: string, status: number, data: unknown) {
    super(message);
    this.status = status;
    this.data = data;
    this.name = 'ApiClientError';
  }
}

async function request<TResponse>(
  endpoint: string,
  options: RequestInit = {},
  retryOnUnauthorized = true
): Promise<TResponse> {
  const url = `${API_BASE_URL}${endpoint}`;
  const headers = new Headers(options.headers);

  // Automatically attach Authorization Bearer token if available
  const token = getAccessToken();
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  // Set default Content-Type if not providing FormData
  if (!(options.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const response = await fetch(url, {
    ...options,
    headers,
  });

  let responseData: unknown;
  const contentType = response.headers.get('content-type');
  
  if (contentType && contentType.includes('application/json')) {
    responseData = await response.json();
  } else {
    responseData = await response.text();
  }

  if (!response.ok) {
    if (response.status === 401 && retryOnUnauthorized && shouldAttemptTokenRefresh(endpoint)) {
      const refreshed = await refreshAccessToken();

      if (refreshed) {
        return request<TResponse>(endpoint, options, false);
      }
    }

    const errorMsg = (responseData as { message?: string })?.message || 'An error occurred during the request';
    throw new ApiClientError(
      errorMsg,
      response.status,
      responseData
    );
  }

  return responseData as TResponse;
}

async function refreshAccessToken(): Promise<boolean> {
  const refreshToken = getRefreshToken();

  if (!refreshToken) {
    clearStoredAuth();
    return false;
  }

  try {
    const response = await fetch(`${API_BASE_URL}${API_ROUTES.AUTH_REFRESH}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ refreshToken }),
    });

    const contentType = response.headers.get('content-type');
    const responseData = contentType?.includes('application/json') ? await response.json() : null;

    if (!response.ok) {
      clearStoredAuth();
      return false;
    }

    const authData = (responseData as { data?: AuthResponse })?.data;
    if (!authData?.accessToken) {
      clearStoredAuth();
      return false;
    }

    setAuthTokens(authData.accessToken, authData.refreshToken);
    notifyAuthChange();
    return true;
  } catch {
    clearStoredAuth();
    return false;
  }
}

function shouldAttemptTokenRefresh(endpoint: string): boolean {
  const authEndpoints: string[] = [
    API_ROUTES.AUTH_LOGIN,
    API_ROUTES.AUTH_REGISTER,
    API_ROUTES.AUTH_REFRESH,
  ];

  return !authEndpoints.includes(endpoint);
}

function clearStoredAuth(): void {
  clearAuthTokens();
  notifyAuthChange();
}

function notifyAuthChange(): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event('auth-change'));
  }
}

export async function apiGet<TResponse>(path: string, options?: RequestInit): Promise<TResponse> {
  return request<TResponse>(path, { ...options, method: 'GET' });
}

export async function apiPost<TRequest, TResponse>(
  path: string,
  body?: TRequest,
  options?: RequestInit
): Promise<TResponse> {
  return request<TResponse>(path, {
    ...options,
    method: 'POST',
    body: body ? JSON.stringify(body) : undefined,
  });
}

export async function apiPut<TRequest, TResponse>(
  path: string,
  body?: TRequest,
  options?: RequestInit
): Promise<TResponse> {
  return request<TResponse>(path, {
    ...options,
    method: 'PUT',
    body: body ? JSON.stringify(body) : undefined,
  });
}

export async function apiPatch<TRequest, TResponse>(
  path: string,
  body?: TRequest,
  options?: RequestInit
): Promise<TResponse> {
  return request<TResponse>(path, {
    ...options,
    method: 'PATCH',
    body: body ? JSON.stringify(body) : undefined,
  });
}

export async function apiDelete<TResponse = void>(
  path: string,
  options?: RequestInit
): Promise<TResponse> {
  return request<TResponse>(path, { ...options, method: 'DELETE' });
}

export async function apiPostMultipart<TResponse>(
  path: string,
  formData: FormData,
  options?: RequestInit
): Promise<TResponse> {
  // Do not set Content-Type manually for FormData; fetch will do it automatically with boundary
  return request<TResponse>(path, {
    ...options,
    method: 'POST',
    body: formData,
  });
}
