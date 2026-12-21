"use client";

import { useSyncExternalStore } from "react";
import { getSession, subscribeSessions, type DemoSession } from "./mock-auth";

/**
 * Read the demo session without setState-in-effect. The server snapshot is
 * always null; React swaps in the client value after hydration.
 */
export function useDemoSession(): DemoSession | null {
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
