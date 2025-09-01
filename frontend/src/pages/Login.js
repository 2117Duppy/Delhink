import React, { useState } from 'react';
import { Typography, Box, TextField, Button, Paper } from '@mui/material';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleLogin = async () => {
    if (!username || !password) {
      setError('Username and password are required');
      return;
    }

    try {
      // Call your backend login endpoint
      const response = await axios.post('http://localhost:3000/api/auth/login', {
        username,
        password,
      });

      const { token, role } = response.data;

      // Save token in localStorage
      localStorage.setItem('authToken', token);
      localStorage.setItem('userRole', role);

      // Redirect based on role
      if (role === 'patient') {
        navigate('/'); // Patient homepage
      } else if (role === 'hospital') {
        navigate('/dashboard'); // Hospital staff dashboard
      } else {
        navigate('/'); // Fallback
      }
    } catch (err) {
      console.error('Login error:', err);
      setError(err.response?.data?.message || 'Invalid credentials');
    }
  };

  return (
    <Box sx={{ my: 4, display: 'flex', justifyContent: 'center' }}>
      <Paper elevation={3} sx={{ p: 4, maxWidth: 400, width: '100%' }}>
        <Typography variant="h4" component="h1" gutterBottom align="center">
          Login to DELHINK
        </Typography>

        <TextField
          label="Username"
          fullWidth
          margin="normal"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
        />
        <TextField
          label="Password"
          type="password"
          fullWidth
          margin="normal"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        {error && (
          <Typography color="error" sx={{ mt: 2 }}>
            {error}
          </Typography>
        )}

        <Button
          variant="contained"
          color="primary"
          fullWidth
          onClick={handleLogin}
          sx={{ mt: 3 }}
        >
          Login
        </Button>
      </Paper>
    </Box>
  );
}

export default Login;
