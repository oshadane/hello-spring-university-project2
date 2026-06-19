import { getAccessToken } from "@/lib/auth/authStorage";
import type { ApiErrorResponse, ApiFieldError, ApiResponse } from "@/types/api";

type HttpMethod = "DELETE" | "GET" | "POST" | "PUT";

interface RequestOptions {
  body?: unknown;
  formData?: FormData;
  method: HttpMethod;
}

export class ApiClientError extends Error {
  status: number;
  errors: ApiFieldError[];

  constructor(message: string, status: number, errors: ApiFieldError[] = []) {
    super(message);
    this.name = "ApiClientError";
    this.status = status;
    this.errors = errors;
  }
}

function getApiBaseUrl(): string {
  const baseUrl = process.env.EXPO_PUBLIC_API_BASE_URL?.trim();

  if (!baseUrl) {
    throw new ApiClientError("Mobile API base URL is not configured.", 0);
  }

  return baseUrl.replace(/\/$/, "");
}

function buildUrl(path: string): string {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return `${getApiBaseUrl()}${normalizedPath}`;
}

function isApiErrorResponse(payload: unknown): payload is ApiErrorResponse {
  return (
    typeof payload === "object" &&
    payload !== null &&
    "success" in payload &&
    (payload as { success?: unknown }).success === false
  );
}

function isApiResponse<TResponse>(payload: unknown): payload is ApiResponse<TResponse> {
  return (
    typeof payload === "object" &&
    payload !== null &&
    "success" in payload &&
    (payload as { success?: unknown }).success === true &&
    "data" in payload
  );
}

async function parseJson(response: Response): Promise<unknown> {
  const text = await response.text();

  if (!text) {
    return undefined;
  }

  try {
    return JSON.parse(text) as unknown;
  } catch {
    throw new ApiClientError("The server returned an unreadable response.", response.status);
  }
}

async function request<TResponse>(path: string, options: RequestOptions): Promise<TResponse> {
  const token = await getAccessToken();
  const headers: Record<string, string> = {
    Accept: "application/json",
  };

  let body: BodyInit | undefined;

  if (options.formData) {
    body = options.formData;
  } else if (options.body !== undefined) {
    headers["Content-Type"] = "application/json";
    body = JSON.stringify(options.body);
  }

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let response: Response;

  try {
    response = await fetch(buildUrl(path), {
      method: options.method,
      headers,
      body,
    });
  } catch {
    throw new ApiClientError("Unable to reach the Hello Spring API.", 0);
  }

  const payload = await parseJson(response);

  if (!response.ok || isApiErrorResponse(payload)) {
    const message = isApiErrorResponse(payload) ? payload.message : "Request failed.";
    const errors = isApiErrorResponse(payload) ? payload.errors : [];
    throw new ApiClientError(message, response.status, errors);
  }

  if (isApiResponse<TResponse>(payload)) {
    return payload.data;
  }

  return payload as TResponse;
}

export function apiGet<TResponse>(path: string): Promise<TResponse> {
  return request<TResponse>(path, { method: "GET" });
}

export function apiPost<TRequest, TResponse>(path: string, body?: TRequest): Promise<TResponse> {
  return request<TResponse>(path, { method: "POST", body });
}

export function apiPut<TRequest, TResponse>(path: string, body?: TRequest): Promise<TResponse> {
  return request<TResponse>(path, { method: "PUT", body });
}

export function apiDelete<TResponse>(path: string): Promise<TResponse> {
  return request<TResponse>(path, { method: "DELETE" });
}

export function apiPostMultipart<TResponse>(path: string, formData: FormData): Promise<TResponse> {
  return request<TResponse>(path, { method: "POST", formData });
}
