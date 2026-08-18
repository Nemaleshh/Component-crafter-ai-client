import React, { createContext, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { getStoredUser, setStoredUser, clearStoredUser } from '../utils/storage';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    // Check if user is logged in on mount
    const storedUser = getStoredUser();
    if (storedUser) {
      setUser(storedUser);
    }
    setLoading(false);
  }, []);

  const authenticate = async (endpoint, credentials) => {
    const response = await api.post(endpoint, credentials);
    if (response.data) {
      setStoredUser(response.data);
      setUser(response.data);
      navigate('/dashboard');
    }
    return response.data;
  };

  const login = (email, password) => authenticate('/auth/login', { email, password });

  const register = (name, email, password) => authenticate('/auth/register', { name, email, password });

  const logout = () => {
    clearStoredUser();
    setUser(null);
    navigate('/login');
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout, loading }}>
      {!loading && children}
    </AuthContext.Provider>
  );
};
