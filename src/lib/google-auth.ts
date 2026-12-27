/**
 * Google OAuth via the backend's BetterAuth instance.
 *
 * BetterAuth is mounted at `${NEXT_PUBLIC_API_URL}/api/v1/auth` and exposes
 * `POST /api/v1/auth/sign-in/social` (through `createAuthClient().signIn.social`).
 * After Google redirects back to the client, the BetterAuth session cookie lives
 * on the API origin; `GET /api/v1/auth/token` exchanges that cookie for the
 * JWT used by the rest of the client (`Authorization: Bearer <JWT>`).
 */

import { createAuthClient } from "better-auth/client";
import { API_BASE } from "./api";
import { fetchMe, saveSession, sessionFromUser, type AuthSession } from "./auth";

export const GOOGLE_CALLBACK_PATH = "/auth/google/callback";

export const authClient = createAuthClient({
  baseURL: API_BASE,
  basePath: "/api/v1/auth",
  // Handle the returned authorize URL ourselves so loading/error state stays accurate.
  disableDefaultFetchPlugins: true,
  fetchOptions: {
    credentials: "include",
  },
});

/** Start the Google OAuth flow. Redirects the browser to Google's consent page. */
export async function startGoogleSignIn(): Promise<void> {
  const callbackURL = `${window.location.origin}${GOOGLE_CALLBACK_PATH}`;
  const result = await authClient.signIn.social({
    provider: "google",
    callbackURL,
  });

  if (result.error) {
    throw new Error(
      result.error.message || "Google sign-in is unavailable right now."
    );
  }

  const url = result.data?.url;
  if (!url) {
    throw new Error("Google sign-in did not return a redirect URL.");
  }

  window.location.assign(url);
}

/** Exchange the BetterAuth session cookie for our app JWT and persist the session. */
export async function completeGoogleSignIn(): Promise<AuthSession> {
  const response = await fetch(`${API_BASE}/api/v1/auth/token`, {
    method: "GET",
    credentials: "include",
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(
      response.status === 401
        ? "Google sign-in session expired or was cancelled. Please try again."
        : "Could not complete Google sign-in. Please try again."
    );
  }

  const payload = (await response.json()) as { token?: string; message?: string };
  if (!payload.token) {
    throw new Error(payload.message || "The API did not return an authentication token.");
  }

  const user = await fetchMe(payload.token);
  const session = sessionFromUser(user, payload.token);
  saveSession(session);
  return session;
}
