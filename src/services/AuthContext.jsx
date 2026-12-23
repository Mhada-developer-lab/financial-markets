import { useCallback, useEffect, useMemo, useState } from "react";
import { apiRequest } from "./api";
import { AuthContext } from "./authContext";

function clearStoredSession() {
  localStorage.removeItem("fmwg_session");
  sessionStorage.removeItem("fmwg_session");
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(() => Boolean(localStorage.getItem("fmwg_session") || sessionStorage.getItem("fmwg_session")));

  useEffect(() => {
    let active = true;
    const token = localStorage.getItem("fmwg_session") || sessionStorage.getItem("fmwg_session");
    if (!token) return undefined;
    apiRequest("/auth/me")
      .then((result) => {
        if (active) setUser(result.user);
      })
      .catch((error) => {
        if (!active) return;
        if (error.status === 401) clearStoredSession();
        setUser(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, []);

  const setSession = useCallback((session, remember = false) => {
    clearStoredSession();
    const storage = remember ? localStorage : sessionStorage;
    storage.setItem("fmwg_session", session.token);
    setUser(session.user);
  }, []);

  const logout = useCallback(() => {
    clearStoredSession();
    setUser(null);
  }, []);

  const updateProfile = useCallback((profile) => {
    setUser((current) => current ? { ...current, ...profile } : profile);
  }, []);

  const value = useMemo(() => ({ user, loading, setSession, updateProfile, logout }), [user, loading, setSession, updateProfile, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
