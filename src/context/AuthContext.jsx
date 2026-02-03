import { createContext, useContext, useEffect, useState } from 'react';
import { authApi, premiumApi } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('access_token');
    if (token) {
      loadUser();
    } else {
      setLoading(false);
    }
  }, []);

  const loadUser = async () => {
    try {
      const profile = await premiumApi.getProfile();
      // Merge subscription data into user object for components like Pricing
      setUser({
        ...profile.user,
        subscription: profile.subscription || null
      });
    } catch (error) {
      console.error('Failed to load user:', error);
      authApi.logout();
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password) => {
    // This will throw if login fails - let the component handle the error
    await authApi.login(email, password);
    await loadUser();
    return true; // Return true on success
  };

  const register = async (email, password, name) => {
    await authApi.register(email, password, name);
    await login(email, password);
    return true;
  };

  const logout = () => {
    authApi.logout();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
