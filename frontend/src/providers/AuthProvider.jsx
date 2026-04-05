import { createContext, useEffect, useMemo, useState } from "react";
import { api, setAuthToken } from "../lib/api";

export const AuthContext = createContext(null);

const storageKey = "pulse-auth";

export const AuthProvider = ({ children }) => {
  const [auth, setAuth] = useState(() => {
    const saved = window.localStorage.getItem(storageKey);
    return saved ? JSON.parse(saved) : { token: null, user: null, organization: null };
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setAuthToken(auth.token);
    window.localStorage.setItem(storageKey, JSON.stringify(auth));
  }, [auth]);

  const login = async (payload, mode = "login") => {
    setLoading(true);
    try {
      const endpoint = mode === "register" ? "/auth/register" : "/auth/login";
      const response = await api.post(endpoint, payload);
      setAuth(response.data);
      return response.data;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => setAuth({ token: null, user: null, organization: null });

  const value = useMemo(
    () => ({
      auth,
      isAuthenticated: Boolean(auth.token),
      loading,
      login,
      logout
    }),
    [auth, loading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
