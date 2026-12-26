/**
 * Real JWT authentication against `POST /api/v1/auth/login`,
 * `POST /api/v1/auth/register` and `GET /api/v1/auth/me`.
 *
 * Role claims are always refreshed from the server-verified `/auth/me`
 * endpoint; the browser snapshot is only used to keep the UI responsive
 * between checks.
 */

import {
  apiFetch,
  getStoredToken,
  SESSION_KEY,
  setStoredToken,
} from "./api";

export type AppRole = "buyer" | "seller" | "admin";
export type BackendRole = "user" | "seller" | "admin";
export type SellerStatus = "pending" | "approved" | "rejected" | undefined;

export interface AuthUser {
  _id?: string;
  id?: string;
  name: string;
  email: string;
  role: BackendRole;
  sellerStatus?: SellerStatus;
  isBanned?: boolean;
  emailVerified?: boolean;
  phone?: string;
  shippingAddress?: string;
  address?: string; // legacy alias kept for backward compat
  businessName?: string;
  businessDescription?: string;
  image?: string | null;
  createdAt?: string;
  wishlist?: string[];
}

export interface AuthSession {
  id: string;
  name: string;
  email: string;
  role: AppRole;
  sellerStatus?: SellerStatus;
  token: string;
  user: AuthUser;
}

// Demo sign-in is brokered by /api/demo on the server; no demo credentials are stored in the client bundle.
export const DEMO_ROLES: AppRole[] = ["buyer", "seller", "admin"];

const listeners = new Set<() => void>();
let cachedRaw: string | null | undefined;
let cachedSession: AuthSession | null = null;

export function subscribeSessions(callback: () => void): () => void {
  listeners.add(callback);
  return () => listeners.delete(callback);
}

function notifySessions(): void {
  cachedRaw = undefined;
  listeners.forEach((callback) => callback());
}

export function isApprovedSeller(user: AuthUser | null | undefined): boolean {
  return !!user && user.role === "seller" && user.sellerStatus === "approved";
}

export function roleForUser(user: AuthUser): AppRole {
  if (user.role === "admin") return "admin";
  if (isApprovedSeller(user)) return "seller";
  return "buyer";
}

export function sessionFromUser(user: AuthUser, token: string): AuthSession {
  return {
    id: user._id || user.id || "",
    name: user.name,
    email: user.email,
    role: roleForUser(user),
    sellerStatus: user.sellerStatus,
    token,
    user,
  };
}

export function saveSession(session: AuthSession): void {
  setStoredToken(session.token);
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    } catch {
      // Ignore storage errors; token is kept in memory for this page.
    }
  }
  notifySessions();
}

export function getSession(): AuthSession | null {
  if (typeof window === "undefined") return null;
  const raw = (() => {
    try {
      return window.localStorage.getItem(SESSION_KEY);
    } catch {
      return null;
    }
  })();
  if (raw === cachedRaw) return cachedSession;
  cachedRaw = raw;
  if (!raw) {
    cachedSession = null;
    return null;
  }
  try {
    const parsed = JSON.parse(raw) as AuthSession;
    cachedSession = parsed?.token && parsed?.user ? parsed : null;
    if (!cachedSession) setStoredToken(null);
  } catch {
    cachedSession = null;
    setStoredToken(null);
  }
  return cachedSession;
}

export function clearSession(): void {
  setStoredToken(null);
  if (typeof window !== "undefined") {
    try {
      window.localStorage.removeItem(SESSION_KEY);
      window.localStorage.removeItem("bechedaw.demo.session");
      window.localStorage.removeItem("bechedaw.demo.accounts");
      window.sessionStorage.removeItem("bechedaw.demo.recent");
    } catch {
      // Ignore storage errors.
    }
  }
  cachedSession = null;
  cachedRaw = undefined;
  notifySessions();
}

export function dashboardHrefForRole(role: AppRole): string {
  if (role === "admin") return "/dashboard/admin";
  if (role === "seller") return "/dashboard/seller";
  return "/dashboard/user";
}

/** Fetch the authenticated user from the backend using the stored JWT. */
export async function fetchMe(token?: string | null): Promise<AuthUser> {
  const data = await apiFetch<{ user: AuthUser }>("/api/v1/auth/me", {
    token: token === undefined ? getStoredToken() : token,
  });
  return data.user;
}

/** Verify the current token against `/auth/me` and update the local session. */
export async function refreshSession(): Promise<AuthSession | null> {
  const token = getStoredToken();
  if (!token) {
    clearSession();
    return null;
  }
  try {
    const user = await fetchMe(token);
    const session = sessionFromUser(user, token);
    saveSession(session);
    return session;
  } catch (err) {
    // Only clear the session when the server definitively rejects the token (401/403).
    // Network errors, 429, or 5xx should keep the local session so a transient outage
    // doesn't log the user out (contract task 13).
    const status = (err as { status?: number } | null)?.status;
    if (status === 401 || status === 403) {
      clearSession();
      return null;
    }
    return getSession();
  }
}

let verificationInFlight: Promise<AuthSession | null> | null = null;

/** Deduplicated `/auth/me` verification so multiple components share one call. */
export function ensureVerifiedSession(): Promise<AuthSession | null> {
  if (!verificationInFlight) {
    verificationInFlight = refreshSession().finally(() => {
      verificationInFlight = null;
    });
  }
  return verificationInFlight;
}

export async function login(
  email: string,
  password: string
): Promise<AuthSession> {
  const data = await apiFetch<{ user: AuthUser; token: string }>(
    "/api/v1/auth/login",
    {
      method: "POST",
      body: { email: email.trim(), password },
      token: null,
    }
  );
  if (!data.token) {
    throw new Error("The API did not return an authentication token.");
  }
  const user = await fetchMe(data.token);
  const session = sessionFromUser(user, data.token);
  saveSession(session);
  return session;
}

export interface RegisterInput {
  name: string;
  email: string;
  password: string;
  intent: "buy" | "sell";
  businessName?: string;
  businessDescription?: string;
}

export async function register(input: RegisterInput): Promise<AuthSession> {
  const data = await apiFetch<{ user: AuthUser; token: string }>(
    "/api/v1/auth/register",
    {
      method: "POST",
      body: input,
      token: null,
    }
  );
  if (!data.token) {
    throw new Error("The API did not return an authentication token.");
  }
  const user = await fetchMe(data.token);
  const session = sessionFromUser(user, data.token);
  saveSession(session);
  return session;
}

