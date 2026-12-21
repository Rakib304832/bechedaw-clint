/**
 * ⚠️  DEMO ONLY — MOCK AUTHENTICATION (NOT REAL SECURITY)
 *
 * This module exists so the client UI can be previewed without a backend.
 * It stores a fake session in sessionStorage and "verifies" credentials in the
 * browser. ANYONE can bypass this by editing browser storage.
 *
 * In production:
 *   - DELETE this file.
 *   - Verify identity and role on the server (never trust client-side role claims).
 *   - Protect admin routes with a server-checked session / middleware.
 *   - Use real OAuth for Google sign-in.
 */

export type DemoRole = "buyer" | "seller" | "admin";
export type PublicRole = Exclude<DemoRole, "admin">;

export interface DemoSession {
  role: DemoRole;
  name: string;
  email: string;
}

interface StoredAccount {
  email: string;
  name: string;
  role: PublicRole;
}

const SESSION_KEY = "bechedaw.demo.session";
const ACCOUNTS_KEY = "bechedaw.demo.accounts";

/**
 * Built-in demo credentials for previewing each role.
 * Mock only — do not treat these as secrets. Real admin verification belongs
 * on the server.
 */
const MOCK_CREDENTIALS: Record<string, { password: string; role: DemoRole; name: string }> = {
  "admin@bechedaw.demo": { password: "demo1234", role: "admin", name: "Bechedaw Admin" },
  "buyer@bechedaw.demo": { password: "demo1234", role: "buyer", name: "Rakib Hossain" },
  "seller@bechedaw.demo": { password: "demo1234", role: "seller", name: "Rahim Uddin" },
};

const listeners = new Set<() => void>();
let cachedRaw: string | null | undefined;
let cachedSession: DemoSession | null = null;

/** Subscribe to session changes (used by useSyncExternalStore). */
export function subscribeSessions(callback: () => void): () => void {
  listeners.add(callback);
  return () => listeners.delete(callback);
}

function notifySessions(): void {
  cachedRaw = undefined;
  listeners.forEach((callback) => callback());
}

function storage(): Storage | null {
  return typeof window === "undefined" ? null : window.sessionStorage;
}

function localStore(): Storage | null {
  return typeof window === "undefined" ? null : window.localStorage;
}

export function getStoredAccounts(): StoredAccount[] {
  const store = localStore();
  if (!store) return [];
  try {
    const raw = store.getItem(ACCOUNTS_KEY);
    return raw ? (JSON.parse(raw) as StoredAccount[]) : [];
  } catch {
    return [];
  }
}

/** Register a buyer/seller demo account locally. Admin is never accepted here. */
export function registerDemoAccount(input: { email: string; name: string; role: PublicRole }): void {
  const store = localStore();
  if (!store) return;
  const email = input.email.trim().toLowerCase();
  const accounts = getStoredAccounts().filter((a) => a.email !== email);
  accounts.push({ email, name: input.name.trim(), role: input.role });
  store.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
}

/** Resolve a role from email + password. Returns null when credentials are invalid. */
export function signInWithPassword(email: string, password: string): DemoSession | null {
  const normalized = email.trim().toLowerCase();
  if (!normalized || !password) return null;

  const builtIn = MOCK_CREDENTIALS[normalized];
  if (builtIn) {
    if (builtIn.password !== password) return null;
    return { role: builtIn.role, name: builtIn.name, email: normalized };
  }

  const account = getStoredAccounts().find((a) => a.email === normalized);
  if (account) {
    return { role: account.role, name: account.name, email: normalized };
  }

  // Unknown email: treated as a new buyer demo account (mock behaviour only).
  return {
    role: "buyer",
    name: normalized.split("@")[0] || "Buyer",
    email: normalized,
  };
}

/** Demo Google sign-in. Never returns an admin session. */
export function signInWithGoogle(role: PublicRole): DemoSession {
  return {
    role,
    name: role === "seller" ? "Google Seller" : "Google Buyer",
    email: `${role}.google@bechedaw.demo`,
  };
}

export function saveSession(session: DemoSession): void {
  const store = storage();
  if (store) store.setItem(SESSION_KEY, JSON.stringify(session));
  notifySessions();
}

export function getSession(): DemoSession | null {
  const store = storage();
  if (!store) return null;
  const raw = store.getItem(SESSION_KEY);
  if (raw === cachedRaw) return cachedSession;
  cachedRaw = raw;
  try {
    cachedSession = raw ? (JSON.parse(raw) as DemoSession) : null;
  } catch {
    cachedSession = null;
  }
  return cachedSession;
}

export function clearSession(): void {
  const store = storage();
  if (store) store.removeItem(SESSION_KEY);
  notifySessions();
}

export function dashboardHrefForRole(role: DemoRole): string {
  if (role === "admin") return "/admin";
  if (role === "seller") return "/seller/dashboard";
  return "/buyer/dashboard";
}
