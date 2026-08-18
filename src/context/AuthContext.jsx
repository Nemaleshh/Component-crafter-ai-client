import React, { createContext, useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import api, { UNAUTHORIZED_EVENT } from '../services/api';
import { readJSON, writeJSON, removeItem } from '../utils/storage';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    // Check if user is logged in on mount
    const storedUser = readJSON('user');
    if (storedUser?.token) {
      setUser(storedUser);
    } else if (storedUser) {
      console.warn('Stored session has no token, clearing it');
      removeItem('user');
    }
    setLoading(false);
  }, []);

  const logout = useCallback(() => {
    removeItem('user');
    setUser(null);
    navigate('/login');
  }, [navigate]);

  // The API layer clears rejected tokens; mirror that into React state so the
  // user is not left on a page that can no longer load any data.
  useEffect(() => {
    const handleUnauthorized = () => {
      setUser(null);
      navigate('/login');
    };
    window.addEventListener(UNAUTHORIZED_EVENT, handleUnauthorized);
    return () => window.removeEventListener(UNAUTHORIZED_EVENT, handleUnauthorized);
  }, [navigate]);

  const startSession = (data) => {
    if (!data?.token) {
      throw new Error('The server did not return a valid session. Please try again.');
    }
    if (!writeJSON('user', data)) {
      throw new Error('Could not save your session. Enable browser storage and try again.');
    }
    setUser(data);
    navigate('/dashboard');
    return data;
  };

  const login = async (email, password) => {
    const response = await api.post('/auth/login', { email, password });
    return startSession(response.data);
  };

  const register = async (name, email, password) => {
    const response = await api.post('/auth/register', { name, email, password });
    return startSession(response.data);
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout, loading }}>
      {!loading && children}
    </AuthContext.Provider>
  );
};
