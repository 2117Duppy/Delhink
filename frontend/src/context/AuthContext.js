import React, { createContext, useState, useContext, useEffect } from 'react';
import axios from 'axios';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'info' });

  useEffect(() => {
    const loadUser = async () => {
      const token = localStorage.getItem('token');
      if (token) {
        try {
          // In a real app, you'd verify the token with the backend
          // For now, just assume if token exists, user is logged in (simplified)
          // You might also decode the token to get user info or fetch user profile
          // const res = await axios.get('/api/auth/me', { headers: { 'x-auth-token': token } });
          // setUser(res.data);
          // For demo, assuming token implies a role. This should come from backend.
          const decodedToken = JSON.parse(atob(token.split('.')[1])); // Basic decode for demo
          setUser({ token: token, role: decodedToken.user.role, username: decodedToken.user.username });
        } catch (err) {
          console.error('Token verification failed', err);
          localStorage.removeItem('token');
          setUser(null);
          setSnackbar({ open: true, message: 'Session expired or invalid. Please log in again.', severity: 'error' });
        }
      }
      setLoading(false);
    };
    loadUser();
  }, []);

  const login = async (username, password) => {
    try {
      const res = await axios.post('http://localhost:3000/api/auth/login', { username, password });
      const { token, role } = res.data; // Assuming backend returns token and role
      localStorage.setItem('token', token);
      setUser({ token, role, username });
      setSnackbar({ open: true, message: 'Logged in successfully!', severity: 'success' });
      return true;
    } catch (err) {
      console.error('Login failed:', err);
      setSnackbar({ open: true, message: err.response?.data?.msg || 'Login failed. Invalid credentials.', severity: 'error' });
      setUser(null);
      return false;
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
    setSnackbar({ open: true, message: 'Logged out successfully.', severity: 'info' });
  };

  const handleSnackbarClose = (event, reason) => {
    if (reason === 'clickaway') {
      return;
    }
    setSnackbar({ ...snackbar, open: false });
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, snackbar, handleSnackbarClose, setSnackbar }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);