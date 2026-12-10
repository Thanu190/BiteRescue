import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import * as authService from '../services/authService';
import { registerUnauthorizedHandler } from '../services/api';
import { useToast } from './ToastContext';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const { showToast } = useToast();

  useEffect(() => {
    registerUnauthorizedHandler(() => {
      setUser(null);
      showToast({
        title: 'Session expired',
        message: 'Please sign in again to continue.',
        type: 'info',
      });
    });
    return () => registerUnauthorizedHandler(null);
  }, [showToast]);

  useEffect(() => {
    let active = true;
    authService
      .fetchCurrentUser()
      .then((u) => {
        if (active) setUser(u);
      })
      .catch(() => {
        if (active) setUser(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const signIn = useCallback(async (credentials) => {
    const loggedInUser = await authService.login(credentials);
    setUser(loggedInUser);
    return loggedInUser;
  }, []);

  const signInDemo = useCallback(async (role) => {
    const demoUser = await authService.loginAsDemo(role);
    setUser(demoUser);
    return demoUser;
  }, []);

  const register = useCallback(async (payload) => {
    const created = await authService.register(payload);
    setUser(created);
    return created;
  }, []);

  const updateProfile = useCallback(
    async (updates) => {
      if (!user) return null;
      const updated = await authService.updateOrganizationProfile(user.id, updates);
      setUser(updated);
      return updated;
    },
    [user]
  );

  const signOut = useCallback(async () => {
    await authService.logout();
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: Boolean(user),
        role: user?.role || null,
        signIn,
        signInDemo,
        register,
        updateProfile,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
