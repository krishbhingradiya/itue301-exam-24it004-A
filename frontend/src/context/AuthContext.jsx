import { createContext, useState } from 'react';

const STORAGE_KEY = 'medislot_demo_auth';

const readStoredAuth = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { user: null, token: null, role: null };
    const parsed = JSON.parse(raw);
    if (parsed && parsed.token && parsed.user) {
      return {
        user: parsed.user,
        token: parsed.token,
        role: parsed.role || parsed.user.role || 'patient',
      };
    }
  } catch {
    // Ignore malformed localStorage state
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

  // Isolated demo authentication; replace body with API call in Task 2
  const login = ({ name, email, role = 'patient' }) => {
    const normalizedRole = role === 'doctor' ? 'doctor' : 'patient';
    const nextAuth = {
      user: {
        name: name?.trim() || email.split('@')[0],
        email: email.trim().toLowerCase(),
        role: normalizedRole,
      },
      token: `demo-token-${Date.now()}`,
      role: normalizedRole,
    };

    setAuth(nextAuth);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(nextAuth));
    } catch {
      // Ignore storage errors in restricted environments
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
