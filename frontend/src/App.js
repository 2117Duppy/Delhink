import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import { AppBar, Toolbar, Typography, Button, Box, Container } from '@mui/material';
import { ThemeProvider } from '@mui/material/styles';
import theme from './theme';
import Home from './pages/Home';
import OPDQueue from './pages/OPDQueue';
import BedAdmission from './pages/BedAdmission';
import Inventory from './pages/Inventory';
import Patient from './pages/Patient';
import Admin from './pages/Admin';
import Analytics from './pages/Analytics';
import Directory from './pages/Directory';
import Login from './pages/Login';
import { AuthProvider, useAuth } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';

import NotificationSnackbar from './components/NotificationSnackbar';

function AppContent() {
  const { user, logout, snackbar, handleSnackbarClose } = useAuth();

  return (
    <Box sx={{ flexGrow: 1 }}>
      <AppBar position="static">
        <Toolbar>
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            DELHINK
          </Typography>
          <Button color="inherit" component={Link} to="/">Home</Button>
          {user && (
            <>
              <Button color="inherit" component={Link} to="/opd-queue">OPD Queue</Button>
              <Button color="inherit" component={Link} to="/bed-admission">Beds & Admission</Button>
              <Button color="inherit" component={Link} to="/inventory">Inventory</Button>
              <Button color="inherit" component={Link} to="/patient">Patient</Button>
              <Button color="inherit" component={Link} to="/admin">Admin</Button>
              <Button color="inherit" component={Link} to="/analytics">Analytics</Button>
              <Button color="inherit" component={Link} to="/directory">Directory</Button>
              <Button color="inherit" onClick={logout}>Logout</Button>
            </>
          )}
          {!user && (
            <Button color="inherit" component={Link} to="/login">Login</Button>
          )}
        </Toolbar>
      </AppBar>
      <Container sx={{ mt: 4 }}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />

          {/* Protected Routes */}
          <Route path="/opd-queue" element={<ProtectedRoute allowedRoles={['admin', 'staff', 'doctor']}>
            <OPDQueue />
          </ProtectedRoute>} />
          <Route path="/bed-admission" element={<ProtectedRoute allowedRoles={['admin', 'staff', 'doctor']}>
            <BedAdmission />
          </ProtectedRoute>} />
          <Route path="/inventory" element={<ProtectedRoute allowedRoles={['admin', 'staff']}>
            <Inventory />
          </ProtectedRoute>} />
          <Route path="/patient" element={<ProtectedRoute allowedRoles={['admin', 'staff', 'doctor', 'patient']}>
            <Patient />
          </ProtectedRoute>} />
          <Route path="/admin" element={<ProtectedRoute allowedRoles={['admin']}>
            <Admin />
          </ProtectedRoute>} />
          <Route path="/analytics" element={<ProtectedRoute allowedRoles={['admin', 'city_official']}>
            <Analytics />
          </ProtectedRoute>} />
          <Route path="/directory" element={<ProtectedRoute allowedRoles={['admin', 'hospital_admin', 'city_official']}>
            <Directory />
          </ProtectedRoute>} />

          {/* Add more routes here for other modules */}
        </Routes>
      </Container>
      <NotificationSnackbar
        open={snackbar.open}
        message={snackbar.message}
        severity={snackbar.severity}
        handleClose={handleSnackbarClose}
      />
    </Box>
  );
}

function App() {
  return (
    <ThemeProvider theme={theme}>
      <Router>
        <AuthProvider>
          <AppContent />
        </AuthProvider>
      </Router>
    </ThemeProvider>
  );
}

export default App;