import { getAccessToken } from '../auth/authStorage';
import { ApiErrorResponse } from '@/types/api';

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
  options: RequestInit = {}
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
    const errorMsg = (responseData as { message?: string })?.message || 'An error occurred during the request';
    throw new ApiClientError(
      errorMsg,
      response.status,
      responseData
    );
  }

  return responseData as TResponse;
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
