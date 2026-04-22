import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../lib/api';
import { authStorage } from '../lib/authStorage';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  // Initialize directly from sessionStorage (tab-local) via authStorage helper
  const [user, setUser] = useState(authStorage.getUser());
  const [token, setToken] = useState(authStorage.getToken());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const currentToken = authStorage.getToken();
    if (currentToken) {
      // Silently fetch fresh user profile to avoid stale state
      api.get('/auth/me')
        .then(res => {
          const freshUser = res.data.user;
          setUser(freshUser);
          authStorage.setUser(freshUser);
        })
        .catch(() => {
          // Token expired or invalid — let API interceptor handle redirect
        });
    }
    setLoading(false);
  }, []); // Run once on mount, per tab

  const login = (userData, accessToken, refreshToken) => {
    setUser(userData);
    setToken(accessToken);
    authStorage.setAll(accessToken, refreshToken, userData);
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    authStorage.clearAll();
  };

  const updateUser = (userData) => {
    setUser(userData);
    authStorage.setUser(userData);
  };

  const syncUser = async () => {
    try {
      const res = await api.get('/auth/me');
      if (res.data.success) {
        updateUser(res.data.user);
      }
    } catch (err) {
      console.error('Failed to sync user:', err);
    }
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, logout, updateUser, syncUser, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};

export default AuthContext;
