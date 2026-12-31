import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ApiError, setUnauthorizedHandler } from '../services/api';
import {
  clearSession,
  getCurrentUserRequest,
  getStoredSession,
  loginRequest,
  registerRequest,
  saveSession,
} from '../services/authService';
import { AuthContext } from './authContext';

export function AuthProvider({ children }) {
  const [session, setSession] = useState(() => getStoredSession());
  const [authLoading, setAuthLoading] = useState(false);
  const sessionVersionRef = useRef(0);

  const logout = useCallback(() => {
    sessionVersionRef.current += 1;
    clearSession();
    setSession(null);
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(logout);
    return () => setUnauthorizedHandler(null);
  }, [logout]);

  useEffect(() => {
    const initialToken = getStoredSession()?.token;
    if (!initialToken) return undefined;

    let active = true;
    const versionAtStart = sessionVersionRef.current;

    getCurrentUserRequest()
      .then((user) => {
        if (!active || sessionVersionRef.current !== versionAtStart) return;
        const nextSession = { token: initialToken, user };
        saveSession(nextSession);
        setSession(nextSession);
      })
      .catch((err) => {
        if (!active || sessionVersionRef.current !== versionAtStart) return;
        if (err instanceof ApiError && err.status === 401) {
          logout();
        }
      });

    return () => {
      active = false;
    };
  }, [logout]);

  const login = useCallback(async ({ email, password }) => {
    setAuthLoading(true);
    try {
      const nextSession = await loginRequest({ email, password });
      sessionVersionRef.current += 1;
      saveSession(nextSession);
      setSession(nextSession);
      return nextSession;
    } finally {
      setAuthLoading(false);
    }
  }, []);

  const register = useCallback(async ({ name, email, password, unit_id }) => {
    setAuthLoading(true);
    try {
      const nextSession = await registerRequest({ name, email, password, unit_id });
      if (nextSession?.token && nextSession?.user) {
        sessionVersionRef.current += 1;
        saveSession(nextSession);
        setSession(nextSession);
      }
      return nextSession;
    } finally {
      setAuthLoading(false);
    }
  }, []);

  const value = useMemo(
    () => ({
      user: session?.user ?? null,
      token: session?.token ?? null,
      isAuthenticated: Boolean(session?.token && session?.user),
      authLoading,
      login,
      register,
      logout,
    }),
    [session, authLoading, login, register, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
