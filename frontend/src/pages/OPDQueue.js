import React, { useState, useEffect } from 'react';
import { Typography, Box, TextField, Button, Paper, Grid, MenuItem, Select, InputLabel, FormControl, CircularProgress } from '@mui/material';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

function OPDQueue() {
  const { setSnackbar } = useAuth();
  const [patientName, setPatientName] = useState('');
  const [department, setDepartment] = useState('');
  const [priority, setPriority] = useState('normal');
  const [hospitalId, setHospitalId] = useState('hospital123'); // Placeholder for now
  const [queue, setQueue] = useState([]);
  const [tokenToUpdate, setTokenToUpdate] = useState('');
  const [newStatus, setNewStatus] = useState('');
  const [loading, setLoading] = useState(false);

  // Validation states
  const [patientNameError, setPatientNameError] = useState(false);
  const [departmentError, setDepartmentError] = useState(false);

  const departments = ['General Medicine', 'Pediatrics', 'Cardiology', 'Orthopedics', 'Dermatology'];

  const fetchQueueStatus = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`http://localhost:3000/api/opd/status?hospitalId=${hospitalId}`);
      setQueue(response.data);
    } catch (error) {
      console.error('Error fetching queue status:', error);
      setSnackbar({ open: true, message: 'Failed to fetch queue status.', severity: 'error' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQueueStatus();
    const interval = setInterval(fetchQueueStatus, 5000); // Refresh every 5 seconds
    return () => clearInterval(interval);
  }, [hospitalId]);

  const handleGenerateToken = async () => {
    // Client-side validation
    let isValid = true;
    if (!patientName.trim()) {
      setPatientNameError(true);
      isValid = false;
    } else {
      setPatientNameError(false);
    }
    if (!department) {
      setDepartmentError(true);
      isValid = false;
    } else {
      setDepartmentError(false);
    }

    if (!isValid) {
      setSnackbar({ open: true, message: 'Please fill in all required fields.', severity: 'warning' });
      return;
    }

    try {
      setLoading(true);
      const response = await axios.post('http://localhost:3000/api/opd/generate-token', {
        patientName,
        department,
        priority,
        hospitalId,
      });
      setSnackbar({ open: true, message: `Token Generated: ${response.data.token}`, severity: 'success' });
      setPatientName('');
      setDepartment('');
      setPriority('normal');
      fetchQueueStatus();
    } catch (error) {
      console.error('Error generating token:', error);
      setSnackbar({ open: true, message: 'Failed to generate token.', severity: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async () => {
    try {
      setLoading(true);
      await axios.put('http://localhost:3000/api/opd/update-status', {
        token: tokenToUpdate,
        status: newStatus,
      });
      setSnackbar({ open: true, message: `Token ${tokenToUpdate} status updated to ${newStatus}`, severity: 'success' });
      setTokenToUpdate('');
      setNewStatus('');
      fetchQueueStatus();
    } catch (error) {
      console.error('Error updating status:', error);
      setSnackbar({ open: true, message: 'Failed to update token status.', severity: 'error' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box sx={{ my: 4 }}>
      <Typography variant="h4" component="h1" gutterBottom>
        OPD Queue Management
      </Typography>

      <Grid container spacing={3}>
        {/* Generate Token Section */}
        <Grid item xs={12} md={6}>
          <Paper elevation={3} sx={{ p: 3 }}>
            <Typography variant="h5" gutterBottom>Generate New Token</Typography>
            <TextField
              label="Patient Name"
              fullWidth
              margin="normal"
              value={patientName}
              onChange={(e) => setPatientName(e.target.value)}
              error={patientNameError}
              helperText={patientNameError ? 'Patient Name is required' : ''}
            />
            <FormControl fullWidth margin="normal" error={departmentError}>
              <InputLabel>Department</InputLabel>
              <Select
                value={department}
                label="Department"
                onChange={(e) => setDepartment(e.target.value)}
              >
                {departments.map((dept) => (
                  <MenuItem key={dept} value={dept}>{dept}</MenuItem>
                ))}
              </Select>
              {departmentError && <Typography variant="caption" color="error">Department is required</Typography>}
            </FormControl>
            <FormControl fullWidth margin="normal">
              <InputLabel>Priority</InputLabel>
              <Select
                value={priority}
                label="Priority"
                onChange={(e) => setPriority(e.target.value)}
              >
                <MenuItem value="normal">Normal</MenuItem>
                <MenuItem value="emergency">Emergency</MenuItem>
                <MenuItem value="elderly">Elderly</MenuItem>
                <MenuItem value="pregnant">Pregnant</MenuItem>
              </Select>
            </FormControl>
            <Button variant="contained" color="primary" onClick={handleGenerateToken} sx={{ mt: 2 }} disabled={loading}>
              {loading ? <CircularProgress size={24} /> : 'Generate Token'}
            </Button>
          </Paper>
        </Grid>

        {/* Live Queue Status Section */}
        <Grid item xs={12} md={6}>
          <Paper elevation={3} sx={{ p: 3 }}>
            <Typography variant="h5" gutterBottom>Live Queue Status</Typography>
            {loading ? (
              <Box sx={{ display: 'flex', justifyContent: 'center' }}><CircularProgress /></Box>
            ) : queue.length === 0 ? (
              <Typography>No patients in queue.</Typography>
            ) : (
              <Box>
                {queue.map((item) => (
                  <Box key={item.token} sx={{ mb: 1, p: 1, border: '1px solid #eee', borderRadius: '4px' }}>
                    <Typography variant="body1"><strong>Token:</strong> {item.token}</Typography>
                    <Typography variant="body2"><strong>Patient:</strong> {item.patientName}</Typography>
                    <Typography variant="body2"><strong>Department:</strong> {item.department}</Typography>
                    <Typography variant="body2"><strong>Status:</strong> {item.status}</Typography>
                    <Typography variant="body2"><strong>Priority:</strong> {item.priority}</Typography>
                  </Box>
                ))}
              </Box>
            )}
          </Paper>
        </Grid>

        {/* Update Token Status Section */}
        <Grid item xs={12}>
          <Paper elevation={3} sx={{ p: 3, mt: 3 }}>
            <Typography variant="h5" gutterBottom>Update Token Status (Hospital Staff)</Typography>
            <TextField
              label="Token to Update"
              fullWidth
              margin="normal"
              value={tokenToUpdate}
              onChange={(e) => setTokenToUpdate(e.target.value)}
            />
            <FormControl fullWidth margin="normal">
              <InputLabel>New Status</InputLabel>
              <Select
                value={newStatus}
                label="New Status"
                onChange={(e) => setNewStatus(e.target.value)}
              >
                <MenuItem value="waiting">Waiting</MenuItem>
                <MenuItem value="in-progress">In Progress</MenuItem>
                <MenuItem value="completed">Completed</MenuItem>
                <MenuItem value="cancelled">Cancelled</MenuItem>
              </Select>
            </FormControl>
            <Button variant="contained" color="secondary" onClick={handleUpdateStatus} sx={{ mt: 2 }} disabled={loading}>
              {loading ? <CircularProgress size={24} /> : 'Update Status'}
            </Button>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
}

export default OPDQueue;
