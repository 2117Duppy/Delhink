import React, { useState, useEffect } from 'react';
import {
  Typography, Box, TextField, Button, Paper, Grid,
  MenuItem, Select, InputLabel, FormControl, CircularProgress
} from '@mui/material';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

function BedAdmission() {
  const { setSnackbar } = useAuth();
  const [hospitalId] = useState('hospital123'); // Placeholder

  // Bed availability state
  const [beds, setBeds] = useState([]);
  const [loadingBeds, setLoadingBeds] = useState(false);

  // Admit patient states
  const [admitPatientId, setAdmitPatientId] = useState('');
  const [admitPatientName, setAdmitPatientName] = useState('');
  const [admitBedNumber, setAdmitBedNumber] = useState('');
  const [admitBedType, setAdmitBedType] = useState('');
  const [loadingAdmit, setLoadingAdmit] = useState(false);

  const [admitPatientIdError, setAdmitPatientIdError] = useState(false);
  const [admitPatientNameError, setAdmitPatientNameError] = useState(false);
  const [admitBedNumberError, setAdmitBedNumberError] = useState(false);
  const [admitBedTypeError, setAdmitBedTypeError] = useState(false);

  // Discharge patient states
  const [dischargePatientId, setDischargePatientId] = useState('');
  const [dischargeBedNumber, setDischargeBedNumber] = useState('');
  const [loadingDischarge, setLoadingDischarge] = useState(false);

  const [dischargePatientIdError, setDischargePatientIdError] = useState(false);
  const [dischargeBedNumberError, setDischargeBedNumberError] = useState(false);

  const bedTypes = ['ICU', 'General', 'Maternity', 'Special Care'];

  // Fetch bed availability
  useEffect(() => {
    const fetchBedAvailability = async () => {
      try {
        setLoadingBeds(true);
        const response = await axios.get(`http://localhost:3000/api/beds/availability?hospitalId=${hospitalId}`);
        setBeds(response.data);
      } catch (error) {
        console.error('Error fetching bed availability:', error);
        setSnackbar({ open: true, message: 'Failed to fetch bed availability.', severity: 'error' });
      } finally {
        setLoadingBeds(false);
      }
    };

    fetchBedAvailability();
    const interval = setInterval(fetchBedAvailability, 5000); // Refresh every 5 seconds
    return () => clearInterval(interval);
  }, [hospitalId, setSnackbar]);

  // Admit patient
  const handleAdmitPatient = async () => {
    let isValid = true;
    if (!admitPatientId.trim()) { setAdmitPatientIdError(true); isValid = false; } else { setAdmitPatientIdError(false); }
    if (!admitPatientName.trim()) { setAdmitPatientNameError(true); isValid = false; } else { setAdmitPatientNameError(false); }
    if (!admitBedNumber.trim()) { setAdmitBedNumberError(true); isValid = false; } else { setAdmitBedNumberError(false); }
    if (!admitBedType) { setAdmitBedTypeError(true); isValid = false; } else { setAdmitBedTypeError(false); }

    if (!isValid) {
      setSnackbar({ open: true, message: 'Please fill in all required fields for admission.', severity: 'warning' });
      return;
    }

    try {
      setLoadingAdmit(true);
      await axios.post('http://localhost:3000/api/beds/admit', {
        hospitalId,
        patientId: admitPatientId,
        patientName: admitPatientName,
        bedNumber: admitBedNumber,
        bedType: admitBedType,
        admissionDate: new Date().toISOString(),
      });
      setSnackbar({ open: true, message: 'Patient admitted successfully!', severity: 'success' });
      setAdmitPatientId('');
      setAdmitPatientName('');
      setAdmitBedNumber('');
      setAdmitBedType('');
      // Refresh bed availability
      setLoadingBeds(true);
      const response = await axios.get(`http://localhost:3000/api/beds/availability?hospitalId=${hospitalId}`);
      setBeds(response.data);
      setLoadingBeds(false);
    } catch (error) {
      console.error('Error admitting patient:', error);
      setSnackbar({ open: true, message: error.response?.data?.msg || 'Failed to admit patient.', severity: 'error' });
    } finally {
      setLoadingAdmit(false);
    }
  };

  // Discharge patient
  const handleDischargePatient = async () => {
    let isValid = true;
    if (!dischargePatientId.trim()) { setDischargePatientIdError(true); isValid = false; } else { setDischargePatientIdError(false); }
    if (!dischargeBedNumber.trim()) { setDischargeBedNumberError(true); isValid = false; } else { setDischargeBedNumberError(false); }

    if (!isValid) {
      setSnackbar({ open: true, message: 'Please fill in all required fields for discharge.', severity: 'warning' });
      return;
    }

    try {
      setLoadingDischarge(true);
      await axios.put('http://localhost:3000/api/beds/discharge', {
        hospitalId,
        patientId: dischargePatientId,
        bedNumber: dischargeBedNumber,
        dischargeDate: new Date().toISOString(),
      });
      setSnackbar({ open: true, message: 'Patient discharged successfully!', severity: 'success' });
      setDischargePatientId('');
      setDischargeBedNumber('');
      // Refresh bed availability
      setLoadingBeds(true);
      const response = await axios.get(`http://localhost:3000/api/beds/availability?hospitalId=${hospitalId}`);
      setBeds(response.data);
      setLoadingBeds(false);
    } catch (error) {
      console.error('Error discharging patient:', error);
      setSnackbar({ open: true, message: error.response?.data?.msg || 'Failed to discharge patient.', severity: 'error' });
    } finally {
      setLoadingDischarge(false);
    }
  };

  return (
    <Box sx={{ my: 4 }}>
      <Typography variant="h4" component="h1" gutterBottom>
        Bed Availability & Patient Admission
      </Typography>

      <Grid container spacing={3}>
        {/* Live Bed Availability */}
        <Grid item xs={12} md={6}>
          <Paper elevation={3} sx={{ p: 3 }}>
            <Typography variant="h5" gutterBottom>Live Bed Availability</Typography>
            {loadingBeds ? (
              <Box sx={{ display: 'flex', justifyContent: 'center' }}><CircularProgress /></Box>
            ) : beds.length === 0 ? (
              <Typography>No bed data available.</Typography>
            ) : (
              <Grid container spacing={2}>
                {beds.map((bed) => (
                  <Grid item xs={6} sm={4} md={3} key={bed._id}>
                    <Paper sx={{
                      p: 2,
                      backgroundColor: bed.isOccupied ? '#ffebee' : '#e8f5e9',
                      border: `1px solid ${bed.isOccupied ? '#ef9a9a' : '#a5d6a7'}`,
                    }}>
                      <Typography variant="subtitle1">Bed: {bed.bedNumber}</Typography>
                      <Typography variant="body2">Type: {bed.bedType}</Typography>
                      <Typography variant="body2">Status: {bed.isOccupied ? 'Occupied' : 'Available'}</Typography>
                      {bed.isOccupied && <Typography variant="body2">Patient: {bed.patientId}</Typography>}
                    </Paper>
                  </Grid>
                ))}
              </Grid>
            )}
          </Paper>
        </Grid>

        {/* Admit Patient */}
        <Grid item xs={12} md={6}>
          <Paper elevation={3} sx={{ p: 3 }}>
            <Typography variant="h5" gutterBottom>Admit Patient</Typography>
            <TextField
              label="Patient ID"
              fullWidth margin="normal"
              value={admitPatientId}
              onChange={(e) => setAdmitPatientId(e.target.value)}
              error={admitPatientIdError}
              helperText={admitPatientIdError ? 'Patient ID is required' : ''}
            />
            <TextField
              label="Patient Name"
              fullWidth margin="normal"
              value={admitPatientName}
              onChange={(e) => setAdmitPatientName(e.target.value)}
              error={admitPatientNameError}
              helperText={admitPatientNameError ? 'Patient Name is required' : ''}
            />
            <TextField
              label="Bed Number"
              fullWidth margin="normal"
              value={admitBedNumber}
              onChange={(e) => setAdmitBedNumber(e.target.value)}
              error={admitBedNumberError}
              helperText={admitBedNumberError ? 'Bed Number is required' : ''}
            />
            <FormControl fullWidth margin="normal" error={admitBedTypeError}>
              <InputLabel>Bed Type</InputLabel>
              <Select
                value={admitBedType}
                label="Bed Type"
                onChange={(e) => setAdmitBedType(e.target.value)}
              >
                {bedTypes.map((type) => (
                  <MenuItem key={type} value={type}>{type}</MenuItem>
                ))}
              </Select>
              {admitBedTypeError && <Typography variant="caption" color="error">Bed Type is required</Typography>}
            </FormControl>
            <Button
              variant="contained"
              color="primary"
              onClick={handleAdmitPatient}
              sx={{ mt: 2 }}
              disabled={loadingAdmit}
            >
              {loadingAdmit ? <CircularProgress size={24} /> : 'Admit Patient'}
            </Button>
          </Paper>
        </Grid>

        {/* Discharge Patient */}
        <Grid item xs={12}>
          <Paper elevation={3} sx={{ p: 3, mt: 3 }}>
            <Typography variant="h5" gutterBottom>Discharge Patient</Typography>
            <TextField
              label="Patient ID"
              fullWidth margin="normal"
              value={dischargePatientId}
              onChange={(e) => setDischargePatientId(e.target.value)}
              error={dischargePatientIdError}
              helperText={dischargePatientIdError ? 'Patient ID is required' : ''}
            />
            <TextField
              label="Bed Number"
              fullWidth margin="normal"
              value={dischargeBedNumber}
              onChange={(e) => setDischargeBedNumber(e.target.value)}
              error={dischargeBedNumberError}
              helperText={dischargeBedNumberError ? 'Bed Number is required' : ''}
            />
            <Button
              variant="contained"
              color="secondary"
              onClick={handleDischargePatient}
              sx={{ mt: 2 }}
              disabled={loadingDischarge}
            >
              {loadingDischarge ? <CircularProgress size={24} /> : 'Discharge Patient'}
            </Button>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
}

export default BedAdmission;
