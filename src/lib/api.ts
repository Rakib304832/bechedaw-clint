/**
 * HTTP client for the Bechedaw Express API.
 * All endpoints live under `/api/v1` and answer with `{ success, message, data }`.
 */

export const API_BASE = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
).replace(/\/+$/, "");

export const TOKEN_KEY = "bechedaw.auth.token";
export const SESSION_KEY = "bechedaw.auth.session";

export class ApiError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export interface ApiEnvelope<T> {
  success: boolean;
  message: string;
  data: T;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

export interface Paginated<T> {
  items: T[];
  pagination: Pagination;
}

export function getStoredToken(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setStoredToken(token: string | null): void {
  if (typeof window === "undefined") return;
  try {
    if (token) window.localStorage.setItem(TOKEN_KEY, token);
    else window.localStorage.removeItem(TOKEN_KEY);
  } catch {
    // Storage unavailable (private mode); the in-memory session still works.
  }
}

export type ApiMethod = "GET" | "POST" | "PATCH" | "PUT" | "DELETE";

export interface ApiOptions {
  method?: ApiMethod;
  body?: unknown;
  token?: string | null;
  signal?: AbortSignal;
}

export async function apiFetch<T>(
  path: string,
  options: ApiOptions = {}
): Promise<T> {
  const { method = "GET", body, signal } = options;
  const token = options.token === undefined ? getStoredToken() : options.token;
  const headers: Record<string, string> = { Accept: "application/json" };
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (token) headers.Authorization = `Bearer ${token}`;

  let response: Response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      cache: "no-store",
      signal,
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") throw error;
    throw new ApiError(
      `Cannot reach the Bechedaw API at ${API_BASE}. Make sure the backend server is running.`,
      0
    );
  }

  let payload: Partial<ApiEnvelope<T>> & { error?: unknown };
  try {
    payload = (await response.json()) as Partial<ApiEnvelope<T>> & { error?: unknown };
  } catch {
    throw new ApiError(
      `Unexpected response from the API (HTTP ${response.status}).`,
      response.status
    );
  }

  if (!response.ok || payload.success === false) {
    throw new ApiError(
      payload.message || `Request failed with status ${response.status}.`,
      response.status
    );
  }

  return payload.data as T;
}

export function queryString(
  params: Record<string, string | number | boolean | undefined | null>
): string {
  const entries = Object.entries(params).filter(
    ([, value]) => value !== undefined && value !== null && value !== ""
  );
  if (entries.length === 0) return "";
  return `?${new URLSearchParams(
    entries.map(([key, value]) => [key, String(value)])
  ).toString()}`;
}
