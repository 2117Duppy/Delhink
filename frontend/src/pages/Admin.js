import React, { useState } from 'react';
import { Typography, Box, TextField, Button, Paper, Grid, MenuItem, Select, InputLabel, FormControl, CircularProgress } from '@mui/material';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

function Admin() {
  const { setSnackbar } = useAuth();
  // User Registration
  const [regUsername, setRegUsername] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regRole, setRegRole] = useState('');
  const [loadingRegUser, setLoadingRegUser] = useState(false);
  const [regUsernameError, setRegUsernameError] = useState(false);
  const [regPasswordError, setRegPasswordError] = useState(false);
  const [regRoleError, setRegRoleError] = useState(false);

  // Doctor Management
  const [docUserId, setDocUserId] = useState('');
  const [docId, setDocId] = useState('');
  const [docFirstName, setDocFirstName] = useState('');
  const [docLastName, setDocLastName] = useState('');
  const [docSpecialization, setDocSpecialization] = useState('');
  const [docContact, setDocContact] = useState('');
  const [docEmail, setDocEmail] = useState('');
  const [docDepartmentId, setDocDepartmentId] = useState('');
  const [loadingAddDoctor, setLoadingAddDoctor] = useState(false);
  const [docUserIdError, setDocUserIdError] = useState(false);
  const [docIdError, setDocIdError] = useState(false);
  const [docFirstNameError, setDocFirstNameError] = useState(false);
  const [docLastNameError, setDocLastNameError] = useState(false);
  const [docSpecializationError, setDocSpecializationError] = useState(false);
  const [docContactError, setDocContactError] = useState(false);
  const [docEmailError, setDocEmailError] = useState(false);

  // Staff Management
  const [staffUserId, setStaffUserId] = useState('');
  const [staffId, setStaffId] = useState('');
  const [staffFirstName, setStaffFirstName] = useState('');
  const [staffLastName, setStaffLastName] = useState('');
  const [staffRole, setStaffRole] = useState('');
  const [staffContact, setStaffContact] = useState('');
  const [staffEmail, setStaffEmail] = useState('');
  const [staffDepartmentId, setStaffDepartmentId] = useState('');
  const [loadingAddStaff, setLoadingAddStaff] = useState(false);
  const [staffUserIdError, setStaffUserIdError] = useState(false);
  const [staffIdError, setStaffIdError] = useState(false);
  const [staffFirstNameError, setStaffFirstNameError] = useState(false);
  const [staffLastNameError, setStaffLastNameError] = useState(false);
  const [staffRoleError, setStaffRoleError] = useState(false);
  const [staffContactError, setStaffContactError] = useState(false);
  const [staffEmailError, setStaffEmailError] = useState(false);

  // Shift Management
  const [shiftUserId, setShiftUserId] = useState('');
  const [shiftDate, setShiftDate] = useState('');
  const [shiftStartTime, setShiftStartTime] = useState('');
  const [shiftEndTime, setShiftEndTime] = useState('');
  const [shiftHospitalId, setShiftHospitalId] = useState('hospital123'); // Placeholder
  const [loadingAddShift, setLoadingAddShift] = useState(false);
  const [shiftUserIdError, setShiftUserIdError] = useState(false);
  const [shiftDateError, setShiftDateError] = useState(false);
  const [shiftStartTimeError, setShiftStartTimeError] = useState(false);
  const [shiftEndTimeError, setShiftEndTimeError] = useState(false);
  const [shiftHospitalIdError, setShiftHospitalIdError] = useState(false);

  // Attendance
  const [attendanceUserId, setAttendanceUserId] = useState('');
  const [attendanceDate, setAttendanceDate] = useState('');
  const [checkInTime, setCheckInTime] = useState('');
  const [checkOutTime, setCheckOutTime] = useState('');
  const [attendanceHospitalId, setAttendanceHospitalId] = useState('hospital123'); // Placeholder
  const [loadingCheckIn, setLoadingCheckIn] = useState(false);
  const [loadingCheckOut, setLoadingCheckOut] = useState(false);
  const [attUserIdError, setAttUserIdError] = useState(false);
  const [attDateError, setAttDateError] = useState(false);
  const [attCheckInTimeError, setAttCheckInTimeError] = useState(false);
  const [attCheckOutTimeError, setAttCheckOutTimeError] = useState(false);
  const [attHospitalIdError, setAttHospitalIdError] = useState(false);

  // Billing
  const [billPatientId, setBillPatientId] = useState('');
  const [billAdmissionId, setBillAdmissionId] = useState('');
  const [billTotalAmount, setBillTotalAmount] = useState('');
  const [billHospitalId, setBillHospitalId] = useState('hospital123'); // Placeholder
  const [loadingCreateBill, setLoadingCreateBill] = useState(false);
  const [billPatientIdError, setBillPatientIdError] = useState(false);
  const [billAdmissionIdError, setBillAdmissionIdError] = useState(false);
  const [billTotalAmountError, setBillTotalAmountError] = useState(false);
  const [billHospitalIdError, setBillHospitalIdError] = useState(false);

  const [updateBillId, setUpdateBillId] = useState('');
  const [updatePaidAmount, setUpdatePaidAmount] = useState('');
  const [updateBillStatus, setUpdateBillStatus] = useState('');
  const [loadingUpdateBill, setLoadingUpdateBill] = useState(false);
  const [updateBillIdError, setUpdateBillIdError] = useState(false);
  const [updatePaidAmountError, setUpdatePaidAmountError] = useState(false);
  const [updateBillStatusError, setUpdateBillStatusError] = useState(false);

  const roles = ['admin', 'doctor', 'staff', 'patient', 'city_official', 'hospital_admin'];
  const staffRoles = ['nurse', 'receptionist', 'pharmacist', 'technician'];
  const billStatuses = ['pending', 'paid', 'partially_paid', 'cancelled'];

  const handleRegisterUser = async () => {
    let isValid = true;
    if (!regUsername.trim()) { setRegUsernameError(true); isValid = false; } else { setRegUsernameError(false); }
    if (!regPassword.trim() || regPassword.length < 6) { setRegPasswordError(true); isValid = false; } else { setRegPasswordError(false); }
    if (!regRole) { setRegRoleError(true); isValid = false; } else { setRegRoleError(false); }

    if (!isValid) { setSnackbar({ open: true, message: 'Please fill in all required fields correctly.', severity: 'warning' }); return; }

    try {
      setLoadingRegUser(true);
      await axios.post('http://localhost:3000/api/admin/users/register', {
        username: regUsername,
        password: regPassword,
        role: regRole,
      });
      setSnackbar({ open: true, message: 'User registered successfully!', severity: 'success' });
      setRegUsername(''); setRegPassword(''); setRegRole('');
    } catch (error) {
      console.error('Error registering user:', error);
      setSnackbar({ open: true, message: error.response?.data?.msg || 'Failed to register user.', severity: 'error' });
    } finally {
      setLoadingRegUser(false);
    }
  };

  const handleAddDoctor = async () => {
    let isValid = true;
    if (!docUserId.trim()) { setDocUserIdError(true); isValid = false; } else { setDocUserIdError(false); }
    if (!docId.trim()) { setDocIdError(true); isValid = false; } else { setDocIdError(false); }
    if (!docFirstName.trim()) { setDocFirstNameError(true); isValid = false; } else { setDocFirstNameError(false); }
    if (!docLastName.trim()) { setDocLastNameError(true); isValid = false; } else { setDocLastNameError(false); }
    if (!docSpecialization.trim()) { setDocSpecializationError(true); isValid = false; } else { setDocSpecializationError(false); }
    if (!docContact.trim()) { setDocContactError(true); isValid = false; } else { setDocContactError(false); }
    if (!docEmail.trim() || !/^[\w-.]+@([\w-]+\.)+[\w-]{2,4}$/.test(docEmail)) { setDocEmailError(true); isValid = false; } else { setDocEmailError(false); }

    if (!isValid) { setSnackbar({ open: true, message: 'Please fill in all required fields correctly for doctor.', severity: 'warning' }); return; }

    try {
      setLoadingAddDoctor(true);
      await axios.post('http://localhost:3000/api/admin/doctors/add', {
        userId: docUserId,
        doctorId: docId,
        firstName: docFirstName,
        lastName: docLastName,
        specialization: docSpecialization,
        contactNumber: docContact,
        email: docEmail,
        departmentId: docDepartmentId,
      });
      setSnackbar({ open: true, message: 'Doctor added successfully!', severity: 'success' });
      setDocUserId(''); setDocId(''); setDocFirstName(''); setDocLastName(''); setDocSpecialization(''); setDocContact(''); setDocEmail(''); setDocDepartmentId('');
    } catch (error) {
      console.error('Error adding doctor:', error);
      setSnackbar({ open: true, message: 'Failed to add doctor.', severity: 'error' });
    } finally {
      setLoadingAddDoctor(false);
    }
  };

  const handleAddStaff = async () => {
    let isValid = true;
    if (!staffUserId.trim()) { setStaffUserIdError(true); isValid = false; } else { setStaffUserIdError(false); }
    if (!staffId.trim()) { setStaffIdError(true); isValid = false; } else { setStaffIdError(false); }
    if (!staffFirstName.trim()) { setStaffFirstNameError(true); isValid = false; } else { setStaffFirstNameError(false); }
    if (!staffLastName.trim()) { setStaffLastNameError(true); isValid = false; } else { setStaffLastNameError(false); }
    if (!staffRole) { setStaffRoleError(true); isValid = false; } else { setStaffRoleError(false); }
    if (!staffContact.trim()) { setStaffContactError(true); isValid = false; } else { setStaffContactError(false); }
    if (!staffEmail.trim() || !/^[\w-.]+@([\w-]+\.)+[\w-]{2,4}$/.test(staffEmail)) { setStaffEmailError(true); isValid = false; } else { setStaffEmailError(false); }

    if (!isValid) { setSnackbar({ open: true, message: 'Please fill in all required fields correctly for staff.', severity: 'warning' }); return; }

    try {
      setLoadingAddStaff(true);
      await axios.post('http://localhost:3000/api/admin/staff/add', {
        userId: staffUserId,
        staffId: staffId,
        firstName: staffFirstName,
        lastName: staffLastName,
        role: staffRole,
        contactNumber: staffContact,
        email: staffEmail,
        departmentId: staffDepartmentId,
      });
      setSnackbar({ open: true, message: 'Staff added successfully!', severity: 'success' });
      setStaffUserId(''); setStaffId(''); setStaffFirstName(''); setStaffLastName(''); setStaffRole(''); setStaffContact(''); setStaffEmail(''); setStaffDepartmentId('');
    } catch (error) {
      console.error('Error adding staff:', error);
      setSnackbar({ open: true, message: 'Failed to add staff.', severity: 'error' });
    } finally {
      setLoadingAddStaff(false);
    }
  };

  const handleAddShift = async () => {
    let isValid = true;
    if (!shiftUserId.trim()) { setShiftUserIdError(true); isValid = false; } else { setShiftUserIdError(false); }
    if (!shiftDate.trim()) { setShiftDateError(true); isValid = false; } else { setShiftDateError(false); }
    if (!shiftStartTime.trim()) { setShiftStartTimeError(true); isValid = false; } else { setShiftStartTimeError(false); }
    if (!shiftEndTime.trim()) { setShiftEndTimeError(true); isValid = false; } else { setShiftEndTimeError(false); }
    if (!shiftHospitalId.trim()) { setShiftHospitalIdError(true); isValid = false; } else { setShiftHospitalIdError(false); }

    if (!isValid) { setSnackbar({ open: true, message: 'Please fill in all required fields correctly for shift.', severity: 'warning' }); return; }

    try {
      setLoadingAddShift(true);
      await axios.post('http://localhost:3000/api/admin/shifts/add', {
        userId: shiftUserId,
        shiftDate: shiftDate,
        startTime: shiftStartTime,
        endTime: shiftEndTime,
        hospitalId: shiftHospitalId,
      });
      setSnackbar({ open: true, message: 'Shift added successfully!', severity: 'success' });
      setShiftUserId(''); setShiftDate(''); setShiftStartTime(''); setShiftEndTime('');
    } catch (error) {
      console.error('Error adding shift:', error);
      setSnackbar({ open: true, message: 'Failed to add shift.', severity: 'error' });
    } finally {
      setLoadingAddShift(false);
    }
  };

  const handleCheckIn = async () => {
    let isValid = true;
    if (!attendanceUserId.trim()) { setAttUserIdError(true); isValid = false; } else { setAttUserIdError(false); }
    if (!attendanceDate.trim()) { setAttDateError(true); isValid = false; } else { setAttDateError(false); }
    if (!checkInTime.trim()) { setAttCheckInTimeError(true); isValid = false; } else { setAttCheckInTimeError(false); }
    if (!attendanceHospitalId.trim()) { setAttHospitalIdError(true); isValid = false; } else { setAttHospitalIdError(false); }

    if (!isValid) { setSnackbar({ open: true, message: 'Please fill in all required fields correctly for check-in.', severity: 'warning' }); return; }

    try {
      setLoadingCheckIn(true);
      await axios.post('http://localhost:3000/api/admin/attendance/check-in', {
        userId: attendanceUserId,
        attendanceDate: attendanceDate,
        checkInTime: checkInTime,
        hospitalId: attendanceHospitalId,
      });
      setSnackbar({ open: true, message: 'Checked in successfully!', severity: 'success' });
      setAttendanceUserId(''); setAttendanceDate(''); setCheckInTime('');
    } catch (error) {
      console.error('Error checking in:', error);
      setSnackbar({ open: true, message: error.response?.data?.msg || 'Failed to check in.', severity: 'error' });
    } finally {
      setLoadingCheckIn(false);
    }
  };

  const handleCheckOut = async () => {
    let isValid = true;
    if (!attendanceUserId.trim()) { setAttUserIdError(true); isValid = false; } else { setAttUserIdError(false); }
    if (!attendanceDate.trim()) { setAttDateError(true); isValid = false; } else { setAttDateError(false); }
    if (!checkOutTime.trim()) { setAttCheckOutTimeError(true); isValid = false; } else { setAttCheckOutTimeError(false); }
    if (!attendanceHospitalId.trim()) { setAttHospitalIdError(true); isValid = false; } else { setAttHospitalIdError(false); }

    if (!isValid) { setSnackbar({ open: true, message: 'Please fill in all required fields correctly for check-out.', severity: 'warning' }); return; }

    try {
      setLoadingCheckOut(true);
      await axios.put('http://localhost:3000/api/admin/attendance/check-out', {
        userId: attendanceUserId,
        attendanceDate: attendanceDate,
        checkOutTime: checkOutTime,
        hospitalId: attendanceHospitalId,
      });
      setSnackbar({ open: true, message: 'Checked out successfully!', severity: 'success' });
      setAttendanceUserId(''); setAttendanceDate(''); setCheckOutTime('');
    } catch (error) {
      console.error('Error checking out:', error);
      setSnackbar({ open: true, message: error.response?.data?.msg || 'Failed to check out.', severity: 'error' });
    } finally {
      setLoadingCheckOut(false);
    }
  };

  const handleCreateBill = async () => {
    let isValid = true;
    if (!billPatientId.trim()) { setBillPatientIdError(true); isValid = false; } else { setBillPatientIdError(false); }
    if (!billAdmissionId.trim()) { setBillAdmissionIdError(true); isValid = false; } else { setBillAdmissionIdError(false); }
    if (!billTotalAmount || parseFloat(billTotalAmount) <= 0) { setBillTotalAmountError(true); isValid = false; } else { setBillTotalAmountError(false); }
    if (!billHospitalId.trim()) { setBillHospitalIdError(true); isValid = false; } else { setBillHospitalIdError(false); }

    if (!isValid) { setSnackbar({ open: true, message: 'Please fill in all required fields correctly for creating bill.', severity: 'warning' }); return; }

    try {
      setLoadingCreateBill(true);
      await axios.post('http://localhost:3000/api/admin/billing/create', {
        patientId: billPatientId,
        admissionId: billAdmissionId,
        totalAmount: parseFloat(billTotalAmount),
        hospitalId: billHospitalId,
      });
      setSnackbar({ open: true, message: 'Bill created successfully!', severity: 'success' });
      setBillPatientId(''); setBillAdmissionId(''); setBillTotalAmount('');
    } catch (error) {
      console.error('Error creating bill:', error);
      setSnackbar({ open: true, message: 'Failed to create bill.', severity: 'error' });
    } finally {
      setLoadingCreateBill(false);
    }
  };

  const handleUpdateBillPayment = async () => {
    let isValid = true;
    if (!updateBillId.trim()) { setUpdateBillIdError(true); isValid = false; } else { setUpdateBillIdError(false); }
    if (!updatePaidAmount || parseFloat(updatePaidAmount) < 0) { setUpdatePaidAmountError(true); isValid = false; } else { setUpdatePaidAmountError(false); }
    if (!updateBillStatus) { setUpdateBillStatusError(true); isValid = false; } else { setUpdateBillStatusError(false); }

    if (!isValid) { setSnackbar({ open: true, message: 'Please fill in all required fields correctly for updating bill payment.', severity: 'warning' }); return; }

    try {
      setLoadingUpdateBill(true);
      await axios.put('http://localhost:3000/api/admin/billing/update-payment', {
        billId: updateBillId,
        paidAmount: parseFloat(updatePaidAmount),
        status: updateBillStatus,
      });
      setSnackbar({ open: true, message: 'Bill payment updated successfully!', severity: 'success' });
      setUpdateBillId(''); setUpdatePaidAmount(''); setUpdateBillStatus('');
    } catch (error) {
      console.error('Error updating bill payment:', error);
      setSnackbar({ open: true, message: error.response?.data?.msg || 'Failed to update bill payment.', severity: 'error' });
    } finally {
      setLoadingUpdateBill(false);
    }
  };

  return (
    <Box sx={{ my: 4 }}>
      <Typography variant="h4" component="h1" gutterBottom>
        Hospital Administration
      </Typography>

      <Grid container spacing={3}>
        {/* User Registration */}
        <Grid item xs={12} md={6}>
          <Paper elevation={3} sx={{ p: 3 }}>
            <Typography variant="h5" gutterBottom>Register New User</Typography>
            <TextField label="Username" fullWidth margin="normal" value={regUsername} onChange={(e) => setRegUsername(e.target.value)}
              error={regUsernameError}
              helperText={regUsernameError ? 'Username is required' : ''}
            />
            <TextField label="Password" type="password" fullWidth margin="normal" value={regPassword} onChange={(e) => setRegPassword(e.target.value)}
              error={regPasswordError}
              helperText={regPasswordError ? 'Password is required (min 6 characters)' : ''}
            />
            <FormControl fullWidth margin="normal" error={regRoleError}>
              <InputLabel>Role</InputLabel>
              <Select value={regRole} label="Role" onChange={(e) => setRegRole(e.target.value)}>
                {roles.map((role) => (<MenuItem key={role} value={role}>{role}</MenuItem>))}
              </Select>
              {regRoleError && <Typography variant="caption" color="error">Role is required</Typography>}
            </FormControl>
            <Button variant="contained" color="primary" onClick={handleRegisterUser} sx={{ mt: 2 }} disabled={loadingRegUser}>
              {loadingRegUser ? <CircularProgress size={24} /> : 'Register User'}
            </Button>
          </Paper>
        </Grid>

        {/* Doctor Management */}
        <Grid item xs={12} md={6}>
          <Paper elevation={3} sx={{ p: 3 }}>
            <Typography variant="h5" gutterBottom>Add New Doctor</Typography>
            <TextField label="User ID" fullWidth margin="normal" value={docUserId} onChange={(e) => setDocUserId(e.target.value)}
              error={docUserIdError}
              helperText={docUserIdError ? 'User ID is required' : ''}
            />
            <TextField label="Doctor ID" fullWidth margin="normal" value={docId} onChange={(e) => setDocId(e.target.value)}
              error={docIdError}
              helperText={docIdError ? 'Doctor ID is required' : ''}
            />
            <TextField label="First Name" fullWidth margin="normal" value={docFirstName} onChange={(e) => setDocFirstName(e.target.value)}
              error={docFirstNameError}
              helperText={docFirstNameError ? 'First Name is required' : ''}
            />
            <TextField label="Last Name" fullWidth margin="normal" value={docLastName} onChange={(e) => setDocLastName(e.target.value)}
              error={docLastNameError}
              helperText={docLastNameError ? 'Last Name is required' : ''}
            />
            <TextField label="Specialization" fullWidth margin="normal" value={docSpecialization} onChange={(e) => setDocSpecialization(e.target.value)}
              error={docSpecializationError}
              helperText={docSpecializationError ? 'Specialization is required' : ''}
            />
            <TextField label="Contact Number" fullWidth margin="normal" value={docContact} onChange={(e) => setDocContact(e.target.value)}
              error={docContactError}
              helperText={docContactError ? 'Contact Number is required' : ''}
            />
            <TextField label="Email" fullWidth margin="normal" type="email" value={docEmail} onChange={(e) => setDocEmail(e.target.value)}
              error={docEmailError}
              helperText={docEmailError ? 'Valid Email is required' : ''}
            />
            <TextField label="Department ID" fullWidth margin="normal" value={docDepartmentId} onChange={(e) => setDocDepartmentId(e.target.value)} />
            <Button variant="contained" color="primary" onClick={handleAddDoctor} sx={{ mt: 2 }} disabled={loadingAddDoctor}>
              {loadingAddDoctor ? <CircularProgress size={24} /> : 'Add Doctor'}
            </Button>
          </Paper>
        </Grid>

        {/* Staff Management */}
        <Grid item xs={12} md={6}>
          <Paper elevation={3} sx={{ p: 3 }}>
            <Typography variant="h5" gutterBottom>Add New Staff</Typography>
            <TextField label="User ID" fullWidth margin="normal" value={staffUserId} onChange={(e) => setStaffUserId(e.target.value)}
              error={staffUserIdError}
              helperText={staffUserIdError ? 'User ID is required' : ''}
            />
            <TextField label="Staff ID" fullWidth margin="normal" value={staffId} onChange={(e) => setStaffId(e.target.value)}
              error={staffIdError}
              helperText={staffIdError ? 'Staff ID is required' : ''}
            />
            <TextField label="First Name" fullWidth margin="normal" value={staffFirstName} onChange={(e) => setStaffFirstName(e.target.value)}
              error={staffFirstNameError}
              helperText={staffFirstNameError ? 'First Name is required' : ''}
            />
            <TextField label="Last Name" fullWidth margin="normal" value={staffLastName} onChange={(e) => setStaffLastName(e.target.value)}
              error={staffLastNameError}
              helperText={staffLastNameError ? 'Last Name is required' : ''}
            />
            <FormControl fullWidth margin="normal" error={staffRoleError}>
              <InputLabel>Role</InputLabel>
              <Select value={staffRole} label="Role" onChange={(e) => setStaffRole(e.target.value)}>
                {staffRoles.map((role) => (<MenuItem key={role} value={role}>{role}</MenuItem>))}
              </Select>
              {staffRoleError && <Typography variant="caption" color="error">Role is required</Typography>}
            </FormControl>
            <TextField label="Contact Number" fullWidth margin="normal" value={staffContact} onChange={(e) => setStaffContact(e.target.value)}
              error={staffContactError}
              helperText={staffContactError ? 'Contact Number is required' : ''}
            />
            <TextField label="Email" fullWidth margin="normal" type="email" value={staffEmail} onChange={(e) => setStaffEmail(e.target.value)}
              error={staffEmailError}
              helperText={staffEmailError ? 'Valid Email is required' : ''}
            />
            <TextField label="Department ID" fullWidth margin="normal" value={staffDepartmentId} onChange={(e) => setStaffDepartmentId(e.target.value)} />
            <Button variant="contained" color="primary" onClick={handleAddStaff} sx={{ mt: 2 }} disabled={loadingAddStaff}>
              {loadingAddStaff ? <CircularProgress size={24} /> : 'Add Staff'}
            </Button>
          </Paper>
        </Grid>

        {/* Shift Management */}
        <Grid item xs={12} md={6}>
          <Paper elevation={3} sx={{ p: 3 }}>
            <Typography variant="h5" gutterBottom>Add New Shift</Typography>
            <TextField label="User ID" fullWidth margin="normal" value={shiftUserId} onChange={(e) => setShiftUserId(e.target.value)}
              error={shiftUserIdError}
              helperText={shiftUserIdError ? 'User ID is required' : ''}
            />
            <TextField label="Shift Date (YYYY-MM-DD)" fullWidth margin="normal" type="date" value={shiftDate} onChange={(e) => setShiftDate(e.target.value)} InputLabelProps={{ shrink: true }}
              error={shiftDateError}
              helperText={shiftDateError ? 'Shift Date is required' : ''}
            />
            <TextField label="Start Time (HH:MM)" fullWidth margin="normal" type="time" value={shiftStartTime} onChange={(e) => setShiftStartTime(e.target.value)} InputLabelProps={{ shrink: true }}
              error={shiftStartTimeError}
              helperText={shiftStartTimeError ? 'Start Time is required' : ''}
            />
            <TextField label="End Time (HH:MM)" fullWidth margin="normal" type="time" value={shiftEndTime} onChange={(e) => setShiftEndTime(e.target.value)} InputLabelProps={{ shrink: true }}
              error={shiftEndTimeError}
              helperText={shiftEndTimeError ? 'End Time is required' : ''}
            />
            <TextField label="Hospital ID" fullWidth margin="normal" value={shiftHospitalId} onChange={(e) => setShiftHospitalId(e.target.value)}
              error={shiftHospitalIdError}
              helperText={shiftHospitalIdError ? 'Hospital ID is required' : ''}
            />
            <Button variant="contained" color="primary" onClick={handleAddShift} sx={{ mt: 2 }} disabled={loadingAddShift}>
              {loadingAddShift ? <CircularProgress size={24} /> : 'Add Shift'}
            </Button>
          </Paper>
        </Grid>

        {/* Attendance Management */}
        <Grid item xs={12} md={6}>
          <Paper elevation={3} sx={{ p: 3 }}>
            <Typography variant="h5" gutterBottom>Attendance</Typography>
            <TextField label="User ID" fullWidth margin="normal" value={attendanceUserId} onChange={(e) => setAttendanceUserId(e.target.value)}
              error={attUserIdError}
              helperText={attUserIdError ? 'User ID is required' : ''}
            />
            <TextField label="Date (YYYY-MM-DD)" fullWidth margin="normal" type="date" value={attendanceDate} onChange={(e) => setAttendanceDate(e.target.value)} InputLabelProps={{ shrink: true }}
              error={attDateError}
              helperText={attDateError ? 'Date is required' : ''}
            />
            <TextField label="Check-in Time (HH:MM)" fullWidth margin="normal" type="time" value={checkInTime} onChange={(e) => setCheckInTime(e.target.value)} InputLabelProps={{ shrink: true }}
              error={attCheckInTimeError}
              helperText={attCheckInTimeError ? 'Check-in Time is required' : ''}
            />
            <TextField label="Check-out Time (HH:MM)" fullWidth margin="normal" type="time" value={checkOutTime} onChange={(e) => setCheckOutTime(e.target.value)} InputLabelProps={{ shrink: true }}
              error={attCheckOutTimeError}
              helperText={attCheckOutTimeError ? 'Check-out Time is required' : ''}
            />
            <TextField label="Hospital ID" fullWidth margin="normal" value={attendanceHospitalId} onChange={(e) => setAttendanceHospitalId(e.target.value)}
              error={attHospitalIdError}
              helperText={attHospitalIdError ? 'Hospital ID is required' : ''}
            />
            <Button variant="contained" color="primary" onClick={handleCheckIn} sx={{ mt: 2, mr: 1 }} disabled={loadingCheckIn}>
              {loadingCheckIn ? <CircularProgress size={24} /> : 'Check In'}
            </Button>
            <Button variant="contained" color="secondary" onClick={handleCheckOut} sx={{ mt: 2 }} disabled={loadingCheckOut}>
              {loadingCheckOut ? <CircularProgress size={24} /> : 'Check Out'}
            </Button>
          </Paper>
        </Grid>

        {/* Billing Management */}
        <Grid item xs={12} md={6}>
          <Paper elevation={3} sx={{ p: 3 }}>
            <Typography variant="h5" gutterBottom>Billing</Typography>
            <TextField label="Patient ID" fullWidth margin="normal" value={billPatientId} onChange={(e) => setBillPatientId(e.target.value)}
              error={billPatientIdError}
              helperText={billPatientIdError ? 'Patient ID is required' : ''}
            />
            <TextField label="Admission ID" fullWidth margin="normal" value={billAdmissionId} onChange={(e) => setBillAdmissionId(e.target.value)}
              error={billAdmissionIdError}
              helperText={billAdmissionIdError ? 'Admission ID is required' : ''}
            />
            <TextField label="Total Amount" fullWidth margin="normal" type="number" value={billTotalAmount} onChange={(e) => setBillTotalAmount(e.target.value)}
              error={billTotalAmountError}
              helperText={billTotalAmountError ? 'Total Amount is required and must be positive' : ''}
            />
            <TextField label="Hospital ID" fullWidth margin="normal" value={billHospitalId} onChange={(e) => setBillHospitalId(e.target.value)}
              error={billHospitalIdError}
              helperText={billHospitalIdError ? 'Hospital ID is required' : ''}
            />
            <Button variant="contained" color="primary" onClick={handleCreateBill} sx={{ mt: 2 }} disabled={loadingCreateBill}>
              {loadingCreateBill ? <CircularProgress size={24} /> : 'Create Bill'}
            </Button>

            <Box sx={{ mt: 3 }}>
              <Typography variant="h6" gutterBottom>Update Bill Payment</Typography>
              <TextField label="Bill ID" fullWidth margin="normal" value={updateBillId} onChange={(e) => setUpdateBillId(e.target.value)}
                error={updateBillIdError}
                helperText={updateBillIdError ? 'Bill ID is required' : ''}
              />
              <TextField label="Paid Amount" fullWidth margin="normal" type="number" value={updatePaidAmount} onChange={(e) => setUpdatePaidAmount(e.target.value)}
                error={updatePaidAmountError}
                helperText={updatePaidAmountError ? 'Paid Amount is required and must be non-negative' : ''}
              />
              <FormControl fullWidth margin="normal" error={updateBillStatusError}>
                <InputLabel>Status</InputLabel>
                <Select value={updateBillStatus} label="Status" onChange={(e) => setUpdateBillStatus(e.target.value)}>
                  {billStatuses.map((status) => (<MenuItem key={status} value={status}>{status}</MenuItem>))}
                </Select>
                {updateBillStatusError && <Typography variant="caption" color="error">Status is required</Typography>}
              </FormControl>
              <Button variant="contained" color="secondary" onClick={handleUpdateBillPayment} sx={{ mt: 2 }} disabled={loadingUpdateBill}>
                {loadingUpdateBill ? <CircularProgress size={24} /> : 'Update Payment'}
              </Button>
            </Box>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
}

export default Admin;
