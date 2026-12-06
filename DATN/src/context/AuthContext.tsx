import React, { createContext, useContext, useState, useEffect } from 'react';
import { User } from '../types';
import { api, setAuthToken, removeAuthToken, getAuthToken } from '../services/api';

interface AuthContextType {
  user: User | null;
  token: string | null;
  loading: boolean;
  login: (credentials: { email: string; password: string }) => Promise<User>;
  socialLogin: (payload: { provider: string; name: string; email: string; avatar?: string; phone?: string }) => Promise<void>;
  register: (userData: any) => Promise<void>;
  logout: () => void;
  updateProfile: (data: any) => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  token: null,
  loading: true,
  login: async () => { throw new Error('Chưa khởi tạo phiên đăng nhập'); },
  socialLogin: async () => {},
  register: async () => {},
  logout: () => {},
  updateProfile: async () => {},
});

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('fb_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [token, setToken] = useState<string | null>(getAuthToken());
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    async function loadUser() {
      if (token) {
        try {
          const res = await api.getProfile();
          if (res.success) {
            setUser(res.user);
            localStorage.setItem('fb_user', JSON.stringify(res.user));
          }
        } catch (err) {
          console.error('Failed to fetch profile:', err);
          logout();
        }
      }
      setLoading(false);
    }
    loadUser();
  }, [token]);

  const login: AuthContextType['login'] = async (credentials) => {
    const res = await api.login(credentials);
    if (!res.success || !res.user || !res.token) {
      throw new Error(res.message || 'Đăng nhập không thành công');
    }
    setAuthToken(res.token);
    setToken(res.token);
    setUser(res.user);
    localStorage.setItem('fb_user', JSON.stringify(res.user));
    return res.user;
  };

  const socialLogin = async (payload: { provider: string; name: string; email: string; avatar?: string; phone?: string }) => {
    const res = await api.socialLogin(payload);
    if (res.success) {
      setAuthToken(res.token);
      setToken(res.token);
      setUser(res.user);
      localStorage.setItem('fb_user', JSON.stringify(res.user));
    }
  };

  const register = async (userData: any) => {
    const res = await api.register(userData);
    if (res.success) {
      setAuthToken(res.token);
      setToken(res.token);
      setUser(res.user);
      localStorage.setItem('fb_user', JSON.stringify(res.user));
    }
  };

  const logout = () => {
    removeAuthToken();
    setToken(null);
    setUser(null);
  };

  const updateProfile = async (data: any) => {
    const res = await api.updateProfile(data);
    if (res.success) {
      setUser(res.user);
      localStorage.setItem('fb_user', JSON.stringify(res.user));
    }
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, socialLogin, register, logout, updateProfile }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
