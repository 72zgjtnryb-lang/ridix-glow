import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

const AuthContext = createContext(null);

const API = axios.create({ baseURL: '/api' });

// Intercepteur JWT
API.interceptors.request.use(config => {
  const token = localStorage.getItem('ridix_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(true);
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem('ridix_dark') !== 'false');

  useEffect(() => {
    if (darkMode) document.documentElement.classList.add('dark');
    else document.documentElement.classList.remove('dark');
    localStorage.setItem('ridix_dark', darkMode);
  }, [darkMode]);

  useEffect(() => {
    const token = localStorage.getItem('ridix_token');
    const role = localStorage.getItem('ridix_role');
    const storedUser = localStorage.getItem('ridix_user');

    if (token && storedUser) {
      try {
        const parsed = JSON.parse(storedUser);
        if (role === 'admin') setAdmin(parsed);
        else setUser(parsed);
      } catch {}
    }
    setLoading(false);
  }, []);

  const login = async (whatsapp, password) => {
    const { data } = await API.post('/auth/login', { whatsapp, password });
    localStorage.setItem('ridix_token', data.token);
    localStorage.setItem('ridix_user', JSON.stringify(data.user));
    localStorage.setItem('ridix_role', 'user');
    setUser(data.user);
    return data;
  };

  const register = async (formData) => {
    const { data } = await API.post('/auth/register', formData);
    localStorage.setItem('ridix_token', data.token);
    localStorage.setItem('ridix_user', JSON.stringify(data.user));
    localStorage.setItem('ridix_role', 'user');
    setUser(data.user);
    return data;
  };

  const adminLogin = async (username, password) => {
    const { data } = await API.post('/auth/admin/login', { username, password });
    localStorage.setItem('ridix_token', data.token);
    localStorage.setItem('ridix_user', JSON.stringify(data.admin));
    localStorage.setItem('ridix_role', 'admin');
    setAdmin(data.admin);
    return data;
  };

  const logout = () => {
    localStorage.removeItem('ridix_token');
    localStorage.removeItem('ridix_user');
    localStorage.removeItem('ridix_role');
    setUser(null);
    setAdmin(null);
  };

  const refreshUser = async () => {
    try {
      const { data } = await API.get('/users/me');
      setUser(data.user);
      localStorage.setItem('ridix_user', JSON.stringify(data.user));
    } catch {}
  };

  return (
    <AuthContext.Provider value={{ user, admin, loading, darkMode, setDarkMode, login, register, adminLogin, logout, refreshUser, API }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
export { API };
