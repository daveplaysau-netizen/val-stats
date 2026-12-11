// Sign-in state. MOCKED for the prototype.
//
// Live version (Riot Sign On / RSO, OAuth 2.0):
//   1. "Sign in with Riot" redirects the browser to
//        https://auth.riotgames.com/authorize?client_id=CLIENT_ID
//          &redirect_uri=https://YOUR-BACKEND.example.com/auth/callback
//          &response_type=code&scope=openid
//   2. The player signs in on Riot's own page and approves access.
//      Agent Ledger never sees their password.
//   3. Riot redirects to the backend callback, which exchanges the code for
//      tokens (the client secret stays on the server) and sets a session cookie.
//   4. The backend redirects back here, and the dashboard loads.
//
// In the prototype, completeSignIn() stands in for steps 1–4.

import { clearCache } from './data/provider.js';

const KEY = 'agentledger.session';

export function getSession() {
  try {
    return JSON.parse(sessionStorage.getItem(KEY));
  } catch {
    return null;
  }
}

export function isSignedIn() {
  return Boolean(getSession());
}

export function completeSignIn() {
  sessionStorage.setItem(KEY, JSON.stringify({ consentedAt: Date.now() }));
}

export function signOut() {
  sessionStorage.removeItem(KEY);
  clearCache();
}

// Live version: also asks the backend to delete stored data and revoke the RSO tokens.
export function revokeAccess() {
  sessionStorage.clear();
  localStorage.clear();
  clearCache();
}
