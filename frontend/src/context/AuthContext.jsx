import { createContext, useCallback, useContext, useEffect, useState } from "react";
import {
  registerRequest,
  loginRequest,
  googleAuthRequest,
  fetchMeRequest,
} from "../services/authApi.js";

const TOKEN_STORAGE_KEY = "renuka_token";
const AuthContext = createContext(null);

/**
 * App-wide auth state. The JWT lives in localStorage (acceptable for this
 * phase — it means a stolen token via XSS could be read directly, which an
 * httpOnly cookie would prevent; revisit if that risk becomes relevant).
 * `user` is re-fetched from /api/auth/me on page load so refreshing the
 * browser doesn't log anyone out.
 */
export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_STORAGE_KEY));
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const persistToken = useCallback((newToken) => {
    if (newToken) localStorage.setItem(TOKEN_STORAGE_KEY, newToken);
    else localStorage.removeItem(TOKEN_STORAGE_KEY);
    setToken(newToken);
  }, []);

  const refreshUser = useCallback(async () => {
    if (!token) {
      setUser(null);
      return;
    }
    try {
      const { user: freshUser } = await fetchMeRequest(token);
      setUser(freshUser);
    } catch {
      // Token invalid/expired — log out quietly rather than loop on it.
      persistToken(null);
      setUser(null);
    }
  }, [token, persistToken]);

  useEffect(() => {
    setLoading(true);
    refreshUser().finally(() => setLoading(false));
    // Intentionally only on mount / when token itself changes identity via login/logout,
    // not on every refreshUser identity change (it already depends on token).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  async function register(payload) {
    const result = await registerRequest(payload);
    persistToken(result.token);
    setUser(result.user);
    return result.user;
  }

  async function login(payload) {
    const result = await loginRequest(payload);
    persistToken(result.token);
    setUser(result.user);
    return result.user;
  }

  async function loginWithGoogle(idToken) {
    const result = await googleAuthRequest(idToken);
    persistToken(result.token);
    setUser(result.user);
    return result.user;
  }

  function logout() {
    persistToken(null);
    setUser(null);
  }

  return (
    <AuthContext.Provider
      value={{ user, token, loading, register, login, loginWithGoogle, logout, refreshUser }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
