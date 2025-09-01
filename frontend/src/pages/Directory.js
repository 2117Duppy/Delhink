import React, { useState, useEffect } from 'react';
import {
  Typography, Box, TextField, Button, Paper, Grid,
  MenuItem, Select, InputLabel, FormControl,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  CircularProgress
} from '@mui/material';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

function Directory() {
  const { setSnackbar } = useAuth();

  // Hospitals list & selection
  const [hospitals, setHospitals] = useState([]);
  const [selectedHospitalId, setSelectedHospitalId] = useState('');
  const [hospitalDetails, setHospitalDetails] = useState(null);
  const [loadingHospitals, setLoadingHospitals] = useState(false);
  const [loadingHospitalData, setLoadingHospitalData] = useState(false);

  // Login state
  const [loginUsername, setLoginUsername] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginHospitalId, setLoginHospitalId] = useState('');
  const [loggedInHospital, setLoggedInHospital] = useState(null);
  const [loadingLogin, setLoadingLogin] = useState(false);
  const [loginErrors, setLoginErrors] = useState({ username: false, password: false, hospitalId: false });

  // Manual data update state
  const initialData = { totalBeds: '', availableBeds: '', icuBeds: '', generalBeds: '', maternityBeds: '', specialCareBeds: '', totalPatients: '' };
  const [manualData, setManualData] = useState(initialData);
  const [manualDataErrors, setManualDataErrors] = useState({});
  const [loadingUpdateManualData, setLoadingUpdateManualData] = useState(false);

  // Doctors & staff
  const [doctors, setDoctors] = useState([]);
  const [staff, setStaff] = useState([]);

  // Fetch hospitals list
  useEffect(() => {
    const fetchHospitals = async () => {
      try {
        setLoadingHospitals(true);
        const response = await axios.get('http://localhost:3000/api/directory/hospitals');
        setHospitals(response.data);
      } catch (error) {
        console.error(error);
        setSnackbar({ open: true, message: 'Failed to fetch hospitals list.', severity: 'error' });
      } finally {
        setLoadingHospitals(false);
      }
    };
    fetchHospitals();
  }, [setSnackbar]);

  // Fetch hospital-specific data
  useEffect(() => {
    if (!selectedHospitalId) return;

    const fetchHospitalData = async () => {
      try {
        setLoadingHospitalData(true);
        const hospital = hospitals.find(h => h.hospital_id === selectedHospitalId) || null;
        setHospitalDetails(hospital);

        if (!hospital) return;

        const [doctorsRes, staffRes] = await Promise.all([
          axios.get(`http://localhost:3000/api/directory/hospitals/${selectedHospitalId}/doctors`),
          axios.get(`http://localhost:3000/api/directory/hospitals/${selectedHospitalId}/staff`)
        ]);

        setDoctors(doctorsRes.data);
        setStaff(staffRes.data);

        setManualData({
          totalBeds: hospital.total_beds || '',
          availableBeds: hospital.available_beds || '',
          icuBeds: hospital.icu_beds || '',
          generalBeds: hospital.general_beds || '',
          maternityBeds: hospital.maternity_beds || '',
          specialCareBeds: hospital.special_care_beds || '',
          totalPatients: hospital.total_patients || '',
        });

        setSnackbar({ open: true, message: 'Hospital data loaded successfully!', severity: 'success' });
      } catch (error) {
        console.error(error);
        setSnackbar({ open: true, message: 'Failed to fetch hospital data.', severity: 'error' });
        setHospitalDetails(null);
        setDoctors([]);
        setStaff([]);
      } finally {
        setLoadingHospitalData(false);
      }
    };

    fetchHospitalData();
  }, [selectedHospitalId, hospitals, setSnackbar]);

  // Handle login
  const handleHospitalLogin = async () => {
    let errors = { username: false, password: false, hospitalId: false };
    if (!loginUsername.trim()) errors.username = true;
    if (!loginPassword.trim()) errors.password = true;
    if (!loginHospitalId.trim()) errors.hospitalId = true;

    setLoginErrors(errors);
    if (Object.values(errors).some(Boolean)) {
      setSnackbar({ open: true, message: 'Please fill in all required login fields.', severity: 'warning' });
      return;
    }

    try {
      setLoadingLogin(true);
      const response = await axios.post('http://localhost:3000/api/directory/hospital-login', {
        username: loginUsername,
        password: loginPassword,
        hospitalId: loginHospitalId,
      });
      setLoggedInHospital(response.data.user);
      setSnackbar({ open: true, message: 'Logged in successfully!', severity: 'success' });
    } catch (error) {
      console.error(error);
      setSnackbar({ open: true, message: error.response?.data?.msg || 'Login failed.', severity: 'error' });
    } finally {
      setLoadingLogin(false);
    }
  };

  // Handle manual data update
  const handleUpdateManualData = async () => {
    const errors = {};
    let isValid = true;
    Object.entries(manualData).forEach(([key, value]) => {
      const num = parseInt(value);
      if (isNaN(num) || num < 0) {
        errors[key] = true;
        isValid = false;
      }
    });
    if (parseInt(manualData.availableBeds) > parseInt(manualData.totalBeds)) {
      errors.availableBeds = true;
      isValid = false;
      setSnackbar({ open: true, message: 'Available Beds cannot exceed Total Beds.', severity: 'warning' });
    }
    setManualDataErrors(errors);
    if (!isValid) return;

    try {
      setLoadingUpdateManualData(true);
      await axios.put(`http://localhost:3000/api/directory/hospitals/${loggedInHospital.hospitalId}/update-manual-data`, {
        totalBeds: parseInt(manualData.totalBeds),
        availableBeds: parseInt(manualData.availableBeds),
        icuBeds: parseInt(manualData.icuBeds),
        generalBeds: parseInt(manualData.generalBeds),
        maternityBeds: parseInt(manualData.maternityBeds),
        specialCareBeds: parseInt(manualData.specialCareBeds),
        totalPatients: parseInt(manualData.totalPatients),
      });
      setSnackbar({ open: true, message: 'Manual data updated successfully!', severity: 'success' });
      // Refresh hospital data
      setSelectedHospitalId(loggedInHospital.hospitalId);
    } catch (error) {
      console.error(error);
      setSnackbar({ open: true, message: 'Failed to update manual data.', severity: 'error' });
    } finally {
      setLoadingUpdateManualData(false);
    }
  };

  return (
    <Box sx={{ my: 4 }}>
      <Typography variant="h4" gutterBottom>Hospital Directory & Manual Data Entry</Typography>
      <Grid container spacing={3}>

        {/* Hospital Selection */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h5">Select Hospital</Typography>
            <FormControl fullWidth margin="normal" disabled={loadingHospitals}>
              <InputLabel>Hospital</InputLabel>
              <Select value={selectedHospitalId} onChange={e => setSelectedHospitalId(e.target.value)} label="Hospital">
                {loadingHospitals ? (
                  <MenuItem disabled><CircularProgress size={20} /></MenuItem>
                ) : hospitals.length === 0 ? (
                  <MenuItem disabled>No hospitals found</MenuItem>
                ) : hospitals.map(h => <MenuItem key={h.hospital_id} value={h.hospital_id}>{h.hospital_name}</MenuItem>)}
              </Select>
            </FormControl>

            {hospitalDetails && (
              <Box sx={{ mt: 3 }}>
                <Typography variant="h6">{hospitalDetails.hospital_name}</Typography>
                <Typography>Address: {hospitalDetails.address}</Typography>
                <Typography>Contact: {hospitalDetails.contact_number}</Typography>
                <Typography>Email: {hospitalDetails.email}</Typography>
                <Typography>Total Beds: {hospitalDetails.total_beds}</Typography>
                <Typography>Available Beds: {hospitalDetails.available_beds}</Typography>
                <Typography>ICU Beds: {hospitalDetails.icu_beds}</Typography>
                <Typography>General Beds: {hospitalDetails.general_beds}</Typography>
                <Typography>Maternity Beds: {hospitalDetails.maternity_beds}</Typography>
                <Typography>Special Care Beds: {hospitalDetails.special_care_beds}</Typography>
                <Typography>Total Patients: {hospitalDetails.total_patients}</Typography>
              </Box>
            )}
          </Paper>
        </Grid>

        {/* Hospital Login */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h5">Hospital Login</Typography>
            {['username', 'password', 'hospitalId'].map((field) => (
              <TextField
                key={field}
                label={field === 'hospitalId' ? 'Hospital ID' : field.charAt(0).toUpperCase() + field.slice(1)}
                type={field === 'password' ? 'password' : 'text'}
                fullWidth
                margin="normal"
                value={{ username: loginUsername, password: loginPassword, hospitalId: loginHospitalId }[field]}
                onChange={(e) => {
                  if (field === 'username') setLoginUsername(e.target.value);
                  if (field === 'password') setLoginPassword(e.target.value);
                  if (field === 'hospitalId') setLoginHospitalId(e.target.value);
                }}
                error={loginErrors[field]}
                helperText={loginErrors[field] ? `${field} is required` : ''}
              />
            ))}
            <Button variant="contained" color="primary" onClick={handleHospitalLogin} disabled={loadingLogin} sx={{ mt: 2 }}>
              {loadingLogin ? <CircularProgress size={24} /> : 'Login'}
            </Button>
            {loggedInHospital && <Typography sx={{ mt: 2 }}>Logged in as {loggedInHospital.username}</Typography>}
          </Paper>
        </Grid>

        {/* Manual Data Update */}
        {loggedInHospital && (
          <Grid item xs={12}>
            <Paper sx={{ p: 3 }}>
              <Typography variant="h5">Update Hospital Data</Typography>
              <Grid container spacing={2}>
                {Object.keys(manualData).map((key) => (
                  <Grid item xs={6} md={3} key={key}>
                    <TextField
                      label={key.replace(/([A-Z])/g, ' $1')}
                      type="number"
                      fullWidth
                      value={manualData[key]}
                      onChange={(e) => setManualData({ ...manualData, [key]: e.target.value })}
                      error={manualDataErrors[key]}
                      helperText={manualDataErrors[key] ? 'Invalid number' : ''}
                    />
                  </Grid>
                ))}
              </Grid>
              <Button variant="contained" color="primary" onClick={handleUpdateManualData} disabled={loadingUpdateManualData} sx={{ mt: 2 }}>
                {loadingUpdateManualData ? <CircularProgress size={24} /> : 'Update Data'}
              </Button>
            </Paper>
          </Grid>
        )}

        {/* Doctors */}
        {selectedHospitalId && (
          <Grid item xs={12} md={6}>
            <Paper sx={{ p: 3 }}>
              <Typography variant="h5">Doctors</Typography>
              {loadingHospitalData ? <CircularProgress /> :
                doctors.length === 0 ? <Typography>No doctors listed.</Typography> :
                  <TableContainer>
                    <Table>
                      <TableHead>
                        <TableRow>
                          <TableCell>Name</TableCell>
                          <TableCell>Specialization</TableCell>
                          <TableCell>Email</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {doctors.map(d => (
                          <TableRow key={d.doctor_id}>
                            <TableCell>{d.first_name} {d.last_name}</TableCell>
                            <TableCell>{d.specialization}</TableCell>
                            <TableCell>{d.email}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </TableContainer>
              }
            </Paper>
          </Grid>
        )}

        {/* Staff */}
        {selectedHospitalId && (
          <Grid item xs={12} md={6}>
            <Paper sx={{ p: 3 }}>
              <Typography variant="h5">Staff</Typography>
              {loadingHospitalData ? <CircularProgress /> :
                staff.length === 0 ? <Typography>No staff listed.</Typography> :
                  <TableContainer>
                    <Table>
                      <TableHead>
                        <TableRow>
                          <TableCell>Name</TableCell>
                          <TableCell>Role</TableCell>
                          <TableCell>Email</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {staff.map(s => (
                          <TableRow key={s.staff_id}>
                            <TableCell>{s.first_name} {s.last_name}</TableCell>
                            <TableCell>{s.role}</TableCell>
                            <TableCell>{s.email}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </TableContainer>
              }
            </Paper>
          </Grid>
        )}
      </Grid>
    </Box>
  );
}

export default Directory;
