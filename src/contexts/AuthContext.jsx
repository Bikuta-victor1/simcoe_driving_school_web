import React, { createContext, useContext, useState, useEffect } from 'react';

// 1) Auth context gives components a single source of truth for user + token.
const AuthContext = createContext();
export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider');
  return ctx;
};

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000';

export const AuthProvider = ({ children }) => {
  // 2) Local state for auth
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser]               = useState(null);
  const [token, setToken]             = useState(null);
  const [loading, setLoading]         = useState(true);

  // 3) On first load, hydrate auth state from localStorage (so refresh persists login)
  useEffect(() => {
    const savedToken = localStorage.getItem('auth_token');
    const savedUser  = localStorage.getItem('user_data');
    if (savedToken && savedUser) {
      setToken(savedToken);
      setUser(JSON.parse(savedUser));
      setIsAuthenticated(true);
    }
    setLoading(false);
  }, []);

  // 4) Helper: store everything in both React state + localStorage
  const persistAuth = (token, user) => {
    localStorage.setItem('auth_token', token);
    localStorage.setItem('user_data', JSON.stringify(user));
    setToken(token);
    setUser(user);
    setIsAuthenticated(true);
  };

  // 5) Login calls our API. If success → store token/user, else bubble up error.
  const login = async (email, password) => {
    try {
      const res = await fetch(`${API_URL}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      if (!res.ok) {
        // Try to read API error; fallback to generic message
        const err = await res.json().catch(() => ({}));
        return { success: false, error: err.error || 'Login failed' };
      }

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        // Give the UI a clear message (shows in your existing toast)
        return { success: false, error: data.error || 'Login failed' };
      }

      persistAuth(data.token, data.user);
      return { success: true };
    } catch (e) {
      console.error(e);
      return { success: false, error: 'Network error' };
    }
  };

  // ✅ Attach token automatically for authed calls
  const authFetch = async (path, options = {}) => {
    const headers = { ...(options.headers || {}) };
    if (token) headers.Authorization = `Bearer ${token}`;
    const res = await fetch(`${API_URL}${path}`, { ...options, headers });
    return res;
  };


  // 6) Logout clears everything.
  const logout = () => {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('user_data');
    setIsAuthenticated(false);
    setUser(null);
    setToken(null);
  };

  // 7) For future fetches that need auth header:

  const value = { isAuthenticated, user, token, login, logout, authFetch, loading };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
