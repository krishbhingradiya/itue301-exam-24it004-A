import { createContext, useState } from 'react';

const STORAGE_KEY = 'medislot_auth';

const isTokenExpired = (token) => {
  try {
    const parts = String(token).split('.');
    if (parts.length !== 3) return true;
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const payload = JSON.parse(atob(base64));
    if (!payload.exp) return false;
    return payload.exp * 1000 <= Date.now();
  } catch {
    return true;
  }
};

const readStoredAuth = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { user: null, token: null, role: null };
    const parsed = JSON.parse(raw);
    if (parsed && parsed.token && parsed.user && !isTokenExpired(parsed.token)) {
      return {
        user: parsed.user,
        token: parsed.token,
        role: parsed.role || parsed.user.role,
      };
    }
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore malformed storage state
  }
  return { user: null, token: null, role: null };
};

export const AuthContext = createContext({
  user: null,
  token: null,
  role: null,
  login: () => {},
  logout: () => {},
});

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(readStoredAuth);

  const login = (userData, token) => {
    const nextAuth = {
      user: userData,
      token,
      role: userData.role,
    };

    setAuth(nextAuth);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(nextAuth));
    } catch {
      // Ignore storage errors
    }

    return nextAuth;
  };

  const logout = () => {
    const cleared = { user: null, token: null, role: null };
    setAuth(cleared);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user: auth.user,
        token: auth.token,
        role: auth.role,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
