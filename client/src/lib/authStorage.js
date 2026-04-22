/**
 * authStorage.js
 *
 * Each browser tab gets its own isolated auth state via sessionStorage.
 * On a fresh tab open (sessionStorage empty), we seed from localStorage
 * so a page refresh within the same tab still restores the session.
 *
 * Tab A logs in as User A  → sessionStorage[tab A] = User A, localStorage = User A
 * Tab B opens separately   → sessionStorage[tab B] seeds from localStorage (User A)
 * Tab B logs in as User B  → sessionStorage[tab B] = User B, localStorage = User B
 *                           → Tab A's sessionStorage is UNTOUCHED → still User A ✅
 */

const KEYS = {
  token: 'token',
  refreshToken: 'refreshToken',
  user: 'user',
};

// On startup, seed sessionStorage from localStorage if this tab has no token yet.
// This handles: browser refresh (same tab re-opens), direct URL navigation.
(function seedFromLocalStorage() {
  if (!sessionStorage.getItem(KEYS.token) && localStorage.getItem(KEYS.token)) {
    sessionStorage.setItem(KEYS.token, localStorage.getItem(KEYS.token));
    const rt = localStorage.getItem(KEYS.refreshToken);
    if (rt) sessionStorage.setItem(KEYS.refreshToken, rt);
    const u = localStorage.getItem(KEYS.user);
    if (u) sessionStorage.setItem(KEYS.user, u);
  }
})();

export const authStorage = {
  getToken: () => sessionStorage.getItem(KEYS.token),

  getRefreshToken: () => sessionStorage.getItem(KEYS.refreshToken),

  getUser: () => {
    const raw = sessionStorage.getItem(KEYS.user);
    try { return raw ? JSON.parse(raw) : null; } catch { return null; }
  },

  setAll: (token, refreshToken, user) => {
    // Write to sessionStorage (tab-local)
    sessionStorage.setItem(KEYS.token, token);
    if (refreshToken) sessionStorage.setItem(KEYS.refreshToken, refreshToken);
    sessionStorage.setItem(KEYS.user, JSON.stringify(user));

    // Also update localStorage so a fresh page refresh on this tab restores state
    localStorage.setItem(KEYS.token, token);
    if (refreshToken) localStorage.setItem(KEYS.refreshToken, refreshToken);
    localStorage.setItem(KEYS.user, JSON.stringify(user));
  },

  setToken: (token) => {
    sessionStorage.setItem(KEYS.token, token);
    localStorage.setItem(KEYS.token, token);
  },

  setUser: (user) => {
    const str = JSON.stringify(user);
    sessionStorage.setItem(KEYS.user, str);
    localStorage.setItem(KEYS.user, str);
  },

  clearAll: () => {
    // Clear this tab's session
    sessionStorage.removeItem(KEYS.token);
    sessionStorage.removeItem(KEYS.refreshToken);
    sessionStorage.removeItem(KEYS.user);
    // Clear localStorage so a fresh tab doesn't pick up a stale session
    localStorage.removeItem(KEYS.token);
    localStorage.removeItem(KEYS.refreshToken);
    localStorage.removeItem(KEYS.user);
  },
};
