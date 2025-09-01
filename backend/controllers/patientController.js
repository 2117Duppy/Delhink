const pg = require('../db/pg');

// Helper for 400 Bad Request
const badRequest = (res, msg) => res.status(400).json({ msg });

// Register a new patient
exports.registerPatient = async (req, res) => {
  const { patientId, firstName, lastName, dateOfBirth, gender, contactNumber, email, address } = req.body;
  if (!patientId || !firstName || !lastName) return badRequest(res, 'Missing required patient fields');

  try {
    const query = `
      INSERT INTO patients(patient_id, first_name, last_name, date_of_birth, gender, contact_number, email, address)
      VALUES($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *;
    `;
    const values = [patientId, firstName, lastName, dateOfBirth, gender, contactNumber, email, address];
    const { rows } = await pg.query(query, values);
    res.status(201).json(rows[0]);
  } catch (err) {
    console.error('registerPatient Error:', err);
    res.status(500).send('Server Error');
  }
};

// Get patient profile
exports.getPatientProfile = async (req, res) => {
  const { patientId } = req.params;
  if (!patientId) return badRequest(res, 'Missing patientId');

  try {
    const { rows } = await pg.query('SELECT * FROM patients WHERE patient_id = $1', [patientId]);
    if (rows.length === 0) return res.status(404).json({ msg: 'Patient not found' });
    res.json(rows[0]);
  } catch (err) {
    console.error('getPatientProfile Error:', err);
    res.status(500).send('Server Error');
  }
};

// Book an appointment
exports.bookAppointment = async (req, res) => {
  const { patientId, hospitalId, doctorId, department, appointmentDate } = req.body;
  if (!patientId || !hospitalId || !doctorId || !appointmentDate) return badRequest(res, 'Missing required fields');

  try {
    const query = `
      INSERT INTO appointments(patient_id, hospital_id, doctor_id, department, appointment_date)
      VALUES($1, $2, $3, $4, $5) RETURNING *;
    `;
    const values = [patientId, hospitalId, doctorId, department, appointmentDate];
    const { rows } = await pg.query(query, values);
    res.status(201).json(rows[0]);
  } catch (err) {
    console.error('bookAppointment Error:', err);
    res.status(500).send('Server Error');
  }
};

// Get patient's appointments
exports.getPatientAppointments = async (req, res) => {
  const { patientId } = req.params;
  if (!patientId) return badRequest(res, 'Missing patientId');

  try {
    const query = 'SELECT * FROM appointments WHERE patient_id = $1 ORDER BY appointment_date DESC';
    const { rows } = await pg.query(query, [patientId]);
    res.json(rows);
  } catch (err) {
    console.error('getPatientAppointments Error:', err);
    res.status(500).send('Server Error');
  }
};

// Add a medical record
exports.addMedicalRecord = async (req, res) => {
  const { patientId, recordType, doctorId, hospitalId, details } = req.body;
  if (!patientId || !recordType || !doctorId || !hospitalId || !details) return badRequest(res, 'Missing required fields');

  try {
    const query = `
      INSERT INTO medical_records(patient_id, record_type, doctor_id, hospital_id, details)
      VALUES($1, $2, $3, $4, $5) RETURNING *;
    `;
    const values = [patientId, recordType, doctorId, hospitalId, details];
    const { rows } = await pg.query(query, values);
    res.status(201).json(rows[0]);
  } catch (err) {
    console.error('addMedicalRecord Error:', err);
    res.status(500).send('Server Error');
  }
};

// Get patient's medical records
exports.getMedicalRecords = async (req, res) => {
  const { patientId } = req.params;
  if (!patientId) return badRequest(res, 'Missing patientId');

  try {
    const query = 'SELECT * FROM medical_records WHERE patient_id = $1 ORDER BY record_date DESC';
    const { rows } = await pg.query(query, [patientId]);
    res.json(rows);
  } catch (err) {
    console.error('getMedicalRecords Error:', err);
    res.status(500).send('Server Error');
  }
};
