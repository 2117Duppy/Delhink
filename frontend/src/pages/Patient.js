import React, { useState, useEffect } from 'react';
import { Typography, Box, TextField, Button, Paper, Grid, MenuItem, Select, InputLabel, FormControl, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, CircularProgress } from '@mui/material';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

function Patient() {
  const { setSnackbar } = useAuth();
  const [patientId, setPatientId] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [gender, setGender] = useState('');
  const [contactNumber, setContactNumber] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');

  const [appointmentHospitalId, setAppointmentHospitalId] = useState('hospital123'); // Placeholder
  const [appointmentDoctorId, setAppointmentDoctorId] = useState('');
  const [appointmentDepartment, setAppointmentDepartment] = useState('');
  const [appointmentDate, setAppointmentDate] = useState('');

  const [medicalRecordType, setMedicalRecordType] = useState('');
  const [medicalRecordDoctorId, setMedicalRecordDoctorId] = useState('');
  const [medicalRecordHospitalId, setMedicalRecordHospitalId] = useState('hospital123'); // Placeholder
  const [medicalRecordDetails, setMedicalRecordDetails] = useState('');

  const [currentPatientProfile, setCurrentPatientProfile] = useState(null);
  const [patientAppointments, setPatientAppointments] = useState([]);
  const [patientMedicalRecords, setPatientMedicalRecords] = useState([]);
  const [loading, setLoading] = useState(false);

  // Validation states for Register Patient
  const [regPatientIdError, setRegPatientIdError] = useState(false);
  const [regFirstNameError, setRegFirstNameError] = useState(false);
  const [regLastNameError, setRegLastNameError] = useState(false);
  const [regContactNumberError, setRegContactNumberError] = useState(false);
  const [regEmailError, setRegEmailError] = useState(false);

  // Validation states for Book Appointment
  const [apptHospitalIdError, setApptHospitalIdError] = useState(false);
  const [apptDepartmentError, setApptDepartmentError] = useState(false);
  const [apptDateError, setApptDateError] = useState(false);

  // Validation states for Add Medical Record
  const [mrRecordTypeError, setMrRecordTypeError] = useState(false);
  const [mrDetailsError, setMrDetailsError] = useState(false);

  const genders = ['Male', 'Female', 'Other'];
  const departments = ['General Medicine', 'Pediatrics', 'Cardiology', 'Orthopedics', 'Dermatology'];
  const recordTypes = ['prescription', 'test_result', 'diagnosis', 'other'];

  const fetchPatientData = async (id) => {
    if (!id) return;
    try {
      setLoading(true);
      const profileRes = await axios.get(`http://localhost:3000/api/patients/${id}`);
      setCurrentPatientProfile(profileRes.data);

      const appointmentsRes = await axios.get(`http://localhost:3000/api/patients/${id}/appointments`);
      setPatientAppointments(appointmentsRes.data);

      const medicalRecordsRes = await axios.get(`http://localhost:3000/api/patients/${id}/medical-records`);
      setPatientMedicalRecords(medicalRecordsRes.data);
      setSnackbar({ open: true, message: 'Patient data loaded successfully!', severity: 'success' });

    } catch (error) {
      console.error('Error fetching patient data:', error);
      setSnackbar({ open: true, message: error.response?.data?.msg || 'Failed to fetch patient data.', severity: 'error' });
      setCurrentPatientProfile(null);
      setPatientAppointments([]);
      setPatientMedicalRecords([]);
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterPatient = async () => {
    // Client-side validation
    let isValid = true;
    if (!patientId.trim()) { setRegPatientIdError(true); isValid = false; } else { setRegPatientIdError(false); }
    if (!firstName.trim()) { setRegFirstNameError(true); isValid = false; } else { setRegFirstNameError(false); }
    if (!lastName.trim()) { setRegLastNameError(true); isValid = false; } else { setRegLastNameError(false); }
    if (!contactNumber.trim()) { setRegContactNumberError(true); isValid = false; } else { setRegContactNumberError(false); }
    if (!email.trim() || !/^[\w-.]+@([\w-]+\.)+[\w-]{2,4}$/.test(email)) { setRegEmailError(true); isValid = false; } else { setRegEmailError(false); }

    if (!isValid) {
      setSnackbar({ open: true, message: 'Please fill in all required fields correctly for registration.', severity: 'warning' });
      return;
    }

    try {
      setLoading(true);
      await axios.post('http://localhost:3000/api/patients/register', {
        patientId,
        firstName,
        lastName,
        dateOfBirth,
        gender,
        contactNumber,
        email,
        address,
      });
      setSnackbar({ open: true, message: 'Patient registered successfully!', severity: 'success' });
      // Clear form and fetch data for the newly registered patient
      fetchPatientData(patientId);
    } catch (error) {
      console.error('Error registering patient:', error);
      setSnackbar({ open: true, message: error.response?.data?.msg || 'Failed to register patient.', severity: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const handleBookAppointment = async () => {
    // Client-side validation
    let isValid = true;
    if (!appointmentHospitalId.trim()) { setApptHospitalIdError(true); isValid = false; } else { setApptHospitalIdError(false); }
    if (!appointmentDepartment) { setApptDepartmentError(true); isValid = false; } else { setApptDepartmentError(false); }
    if (!appointmentDate) { setApptDateError(true); isValid = false; } else { setApptDateError(false); }

    if (!isValid) {
      setSnackbar({ open: true, message: 'Please fill in all required fields for appointment booking.', severity: 'warning' });
      return;
    }

    try {
      setLoading(true);
      await axios.post('http://localhost:3000/api/patients/book-appointment', {
        patientId: currentPatientProfile.patient_id,
        hospitalId: appointmentHospitalId,
        doctorId: appointmentDoctorId,
        department: appointmentDepartment,
        appointmentDate,
      });
      setSnackbar({ open: true, message: 'Appointment booked successfully!', severity: 'success' });
      fetchPatientData(currentPatientProfile.patient_id);
    } catch (error) {
      console.error('Error booking appointment:', error);
      setSnackbar({ open: true, message: 'Failed to book appointment.', severity: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const handleAddMedicalRecord = async () => {
    // Client-side validation
    let isValid = true;
    if (!medicalRecordType) { setMrRecordTypeError(true); isValid = false; } else { setMrRecordTypeError(false); }
    try {
      JSON.parse(medicalRecordDetails);
      setMrDetailsError(false);
    } catch (e) {
      setMrDetailsError(true);
      isValid = false;
    }

    if (!isValid) {
      setSnackbar({ open: true, message: 'Please fill in all required fields correctly for medical record.', severity: 'warning' });
      return;
    }

    try {
      setLoading(true);
      await axios.post('http://localhost:3000/api/patients/medical-record', {
        patientId: currentPatientProfile.patient_id,
        recordType: medicalRecordType,
        doctorId: medicalRecordDoctorId,
        hospitalId: medicalRecordHospitalId,
        details: JSON.parse(medicalRecordDetails), // Assuming details are JSON string
      });
      setSnackbar({ open: true, message: 'Medical record added successfully!', severity: 'success' });
      fetchPatientData(currentPatientProfile.patient_id);
    } catch (error) {
      console.error('Error adding medical record:', error);
      setSnackbar({ open: true, message: 'Failed to add medical record. Ensure details are valid JSON.', severity: 'error' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box sx={{ my: 4 }}>
      <Typography variant="h4" component="h1" gutterBottom>
        Patient Module
      </Typography>

      <Grid container spacing={3}>
        {/* Patient Registration */}
        <Grid item xs={12} md={6}>
          <Paper elevation={3} sx={{ p: 3 }}>
            <Typography variant="h5" gutterBottom>Register New Patient</Typography>
            <TextField label="Patient ID" fullWidth margin="normal" value={patientId} onChange={(e) => setPatientId(e.target.value)}
              error={regPatientIdError}
              helperText={regPatientIdError ? 'Patient ID is required' : ''}
            />
            <TextField label="First Name" fullWidth margin="normal" value={firstName} onChange={(e) => setFirstName(e.target.value)}
              error={regFirstNameError}
              helperText={regFirstNameError ? 'First Name is required' : ''}
            />
            <TextField label="Last Name" fullWidth margin="normal" value={lastName} onChange={(e) => setLastName(e.target.value)}
              error={regLastNameError}
              helperText={regLastNameError ? 'Last Name is required' : ''}
            />
            <TextField label="Date of Birth (YYYY-MM-DD)" fullWidth margin="normal" type="date" value={dateOfBirth} onChange={(e) => setDateOfBirth(e.target.value)} InputLabelProps={{ shrink: true }} />
            <FormControl fullWidth margin="normal">
              <InputLabel>Gender</InputLabel>
              <Select value={gender} label="Gender" onChange={(e) => setGender(e.target.value)}>
                {genders.map((g) => (<MenuItem key={g} value={g}>{g}</MenuItem>))}
              </Select>
            </FormControl>
            <TextField label="Contact Number" fullWidth margin="normal" value={contactNumber} onChange={(e) => setContactNumber(e.target.value)}
              error={regContactNumberError}
              helperText={regContactNumberError ? 'Contact Number is required' : ''}
            />
            <TextField label="Email" fullWidth margin="normal" type="email" value={email} onChange={(e) => setEmail(e.target.value)}
              error={regEmailError}
              helperText={regEmailError ? 'Valid Email is required' : ''}
            />
            <TextField label="Address" fullWidth margin="normal" value={address} onChange={(e) => setAddress(e.target.value)} />
            <Button variant="contained" color="primary" onClick={handleRegisterPatient} sx={{ mt: 2 }} disabled={loading}>
              {loading ? <CircularProgress size={24} /> : 'Register Patient'}
            </Button>
          </Paper>
        </Grid>

        {/* Fetch Patient Data */}
        <Grid item xs={12} md={6}>
          <Paper elevation={3} sx={{ p: 3 }}>
            <Typography variant="h5" gutterBottom>Fetch Patient Data</Typography>
            <TextField label="Enter Patient ID to View/Book" fullWidth margin="normal" value={patientId} onChange={(e) => setPatientId(e.target.value)} />
            <Button variant="contained" color="primary" onClick={() => fetchPatientData(patientId)} sx={{ mt: 2 }} disabled={loading}>
              {loading ? <CircularProgress size={24} /> : 'Load Patient Data'}
            </Button>

            {currentPatientProfile && (
              <Box sx={{ mt: 3 }}>
                <Typography variant="h6">Patient Profile:</Typography>
                <Typography>ID: {currentPatientProfile.patient_id}</Typography>
                <Typography>Name: {currentPatientProfile.first_name} {currentPatientProfile.last_name}</Typography>
                <Typography>Email: {currentPatientProfile.email}</Typography>
                {/* Add more profile details */}
              </Box>
            )}
          </Paper>
        </Grid>

        {/* Book Appointment */}
        {currentPatientProfile && (
          <Grid item xs={12} md={6}>
            <Paper elevation={3} sx={{ p: 3 }}>
              <Typography variant="h5" gutterBottom>Book OPD Appointment</Typography>
              <TextField label="Hospital ID" fullWidth margin="normal" value={appointmentHospitalId} onChange={(e) => setAppointmentHospitalId(e.target.value)}
                error={apptHospitalIdError}
                helperText={apptHospitalIdError ? 'Hospital ID is required' : ''}
              />
              <TextField label="Doctor ID" fullWidth margin="normal" value={appointmentDoctorId} onChange={(e) => setAppointmentDoctorId(e.target.value)} />
              <FormControl fullWidth margin="normal" error={apptDepartmentError}>
                <InputLabel>Department</InputLabel>
                <Select value={appointmentDepartment} label="Department" onChange={(e) => setAppointmentDepartment(e.target.value)}>
                  {departments.map((dept) => (<MenuItem key={dept} value={dept}>{dept}</MenuItem>))}
                </Select>
                {apptDepartmentError && <Typography variant="caption" color="error">Department is required</Typography>}
              </FormControl>
              <TextField label="Appointment Date (YYYY-MM-DDTHH:MM)" fullWidth margin="normal" type="datetime-local" value={appointmentDate} onChange={(e) => setAppointmentDate(e.target.value)} InputLabelProps={{ shrink: true }}
                error={apptDateError}
                helperText={apptDateError ? 'Appointment Date is required' : ''}
              />
              <Button variant="contained" color="primary" onClick={handleBookAppointment} sx={{ mt: 2 }} disabled={loading}>
                {loading ? <CircularProgress size={24} /> : 'Book Appointment'}
              </Button>
            </Paper>
          </Grid>
        )}

        {/* Patient Appointments */}
        {currentPatientProfile && (
          <Grid item xs={12} md={6}>
            <Paper elevation={3} sx={{ p: 3 }}>
              <Typography variant="h5" gutterBottom>Your Appointments</Typography>
              {loading ? (
                <Box sx={{ display: 'flex', justifyContent: 'center' }}><CircularProgress /></Box>
              ) : patientAppointments.length === 0 ? (
                <Typography>No appointments found.</Typography>
              ) : (
                <TableContainer>
                  <Table>
                    <TableHead>
                      <TableRow>
                        <TableCell>Date</TableCell>
                        <TableCell>Department</TableCell>
                        <TableCell>Doctor</TableCell>
                        <TableCell>Status</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {patientAppointments.map((appt) => (
                        <TableRow key={appt.id}>
                          <TableCell>{new Date(appt.appointment_date).toLocaleString()}</TableCell>
                          <TableCell>{appt.department}</TableCell>
                          <TableCell>{appt.doctor_id || 'N/A'}</TableCell>
                          <TableCell>{appt.status}</TableCell>
                        </TableRow>
                      ))
                      }
                    </TableBody>
                  </Table>
                </TableContainer>
              )}
            </Paper>
          </Grid>
        )}

        {/* Add Medical Record */}
        {currentPatientProfile && (
          <Grid item xs={12} md={6}>
            <Paper elevation={3} sx={{ p: 3 }}>
              <Typography variant="h5" gutterBottom>Add Medical Record</Typography>
              <FormControl fullWidth margin="normal" error={mrRecordTypeError}>
                <InputLabel>Record Type</InputLabel>
                <Select value={medicalRecordType} label="Record Type" onChange={(e) => setMedicalRecordType(e.target.value)}>
                  {recordTypes.map((type) => (<MenuItem key={type} value={type}>{type}</MenuItem>))}
                </Select>
                {mrRecordTypeError && <Typography variant="caption" color="error">Record Type is required</Typography>}
              </FormControl>
              <TextField label="Doctor ID" fullWidth margin="normal" value={medicalRecordDoctorId} onChange={(e) => setMedicalRecordDoctorId(e.target.value)} />
              <TextField label="Hospital ID" fullWidth margin="normal" value={medicalRecordHospitalId} onChange={(e) => setMedicalRecordHospitalId(e.target.value)} />
              <TextField label="Details (JSON format)" fullWidth margin="normal" multiline rows={4} value={medicalRecordDetails} onChange={(e) => setMedicalRecordDetails(e.target.value)}
                error={mrDetailsError}
                helperText={mrDetailsError ? 'Details must be valid JSON' : ''}
              />
              <Button variant="contained" color="secondary" onClick={handleAddMedicalRecord} sx={{ mt: 2 }} disabled={loading}>
                {loading ? <CircularProgress size={24} /> : 'Add Record'}
              </Button>
            </Paper>
          </Grid>
        )}

        {/* Patient Medical Records */}
        {currentPatientProfile && (
          <Grid item xs={12} md={6}>
            <Paper elevation={3} sx={{ p: 3 }}>
              <Typography variant="h5" gutterBottom>Your Medical Records</Typography>
              {loading ? (
                <Box sx={{ display: 'flex', justifyContent: 'center' }}><CircularProgress /></Box>
              ) : patientMedicalRecords.length === 0 ? (
                <Typography>No medical records found.</Typography>
              ) : (
                <TableContainer>
                  <Table>
                    <TableHead>
                      <TableRow>
                        <TableCell>Date</TableCell>
                        <TableCell>Type</TableCell>
                        <TableCell>Doctor</TableCell>
                        <TableCell>Hospital</TableCell>
                        <TableCell>Details</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {patientMedicalRecords.map((record) => (
                        <TableRow key={record.id}>
                          <TableCell>{new Date(record.record_date).toLocaleDateString()}</TableCell>
                          <TableCell>{record.record_type}</TableCell>
                          <TableCell>{record.doctor_id || 'N/A'}</TableCell>
                          <TableCell>{record.hospital_id || 'N/A'}</TableCell>
                          <TableCell>{JSON.stringify(record.details)}</TableCell>
                        </TableRow>
                      ))
                      }
                    </TableBody>
                  </Table>
                </TableContainer>
              )}
            </Paper>
          </Grid>
        )}
      </Grid>
    </Box>
  );
}

export default Patient;
