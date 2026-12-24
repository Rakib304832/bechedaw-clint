"use client";

import { useEffect, useSyncExternalStore } from "react";
import { ensureVerifiedSession, getSession, subscribeSessions, type AuthSession } from "./auth";

/** Read the JWT session; the server snapshot is always null before hydration. */
export function useAuthSession(): AuthSession | null {
  return useSyncExternalStore(subscribeSessions, getSession, () => null);
}

/** True only after client hydration, so guards don't redirect too early. */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );
}

/** Verify the stored JWT against `/api/v1/auth/me` once per app mount. */
export function useSessionVerification(): void {
  useEffect(() => {
    if (getSession()) void ensureVerifiedSession();
  }, []);
}
