const pg = require('../db/pg');
const bcrypt = require('bcryptjs');

// Helper: 400 Bad Request
const badRequest = (res, msg) => res.status(400).json({ msg });

// Get list of all hospitals
exports.getAllHospitals = async (req, res) => {
  try {
    const query = `
      SELECT hospital_id, hospital_name, address, city, contact_number, email,
             total_beds, available_beds, icu_beds, general_beds, maternity_beds,
             special_care_beds, total_patients, last_updated_manual_data
      FROM hospitals
      ORDER BY hospital_name
    `;
    const { rows } = await pg.query(query);
    res.json(rows);
  } catch (err) {
    console.error('getAllHospitals Error:', err);
    res.status(500).send('Server Error');
  }
};

// Register a new hospital
exports.registerHospital = async (req, res) => {
  const { hospitalId, hospitalName, address, contactNumber, email } = req.body;
  if (!hospitalId || !hospitalName || !address || !contactNumber || !email) {
    return badRequest(res, 'Missing required hospital fields');
  }
  try {
    const query = `
      INSERT INTO hospitals(hospital_id, hospital_name, address, contact_number, email)
      VALUES($1, $2, $3, $4, $5)
      RETURNING *;
    `;
    const values = [hospitalId, hospitalName, address, contactNumber, email];
    const { rows } = await pg.query(query, values);
    res.status(201).json(rows[0]);
  } catch (err) {
    console.error('registerHospital Error:', err);
    res.status(500).send('Server Error');
  }
};

// Hospital Login (admin)
exports.hospitalLogin = async (req, res) => {
  const { username, password, hospitalId } = req.body;
  if (!username || !password || !hospitalId) return badRequest(res, 'Missing fields');

  try {
    // Check user
    const userQuery = `SELECT * FROM users WHERE username = $1 AND role = 'hospital_admin' LIMIT 1`;
    const { rows } = await pg.query(userQuery, [username]);
    if (rows.length === 0) return badRequest(res, 'Invalid Credentials');

    const user = rows[0];
    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) return badRequest(res, 'Invalid Credentials');

    // Verify hospital exists
    const hospitalQuery = 'SELECT * FROM hospitals WHERE hospital_id = $1';
    const hospitalResult = await pg.query(hospitalQuery, [hospitalId]);
    if (hospitalResult.rows.length === 0) return res.status(404).json({ msg: 'Hospital not found' });

    // Return login success (JWT could be added here)
    res.json({
      msg: 'Hospital login successful',
      user: { id: user.id, username: user.username, role: user.role, hospitalId }
    });
  } catch (err) {
    console.error('hospitalLogin Error:', err);
    res.status(500).send('Server Error');
  }
};

// Update manual hospital data
exports.updateHospitalManualData = async (req, res) => {
  const { hospitalId } = req.params;
  const {
    totalBeds, availableBeds, icuBeds,
    generalBeds, maternityBeds, specialCareBeds, totalPatients
  } = req.body;

  try {
    const query = `
      UPDATE hospitals
      SET
        total_beds = $1,
        available_beds = $2,
        icu_beds = $3,
        general_beds = $4,
        maternity_beds = $5,
        special_care_beds = $6,
        total_patients = $7,
        last_updated_manual_data = CURRENT_TIMESTAMP
      WHERE hospital_id = $8
      RETURNING *;
    `;
    const values = [totalBeds, availableBeds, icuBeds, generalBeds, maternityBeds, specialCareBeds, totalPatients, hospitalId];
    const { rows } = await pg.query(query, values);

    if (rows.length === 0) return res.status(404).json({ msg: 'Hospital not found' });
    res.json(rows[0]);
  } catch (err) {
    console.error('updateHospitalManualData Error:', err);
    res.status(500).send('Server Error');
  }
};

// Get doctors by hospital
exports.getDoctorsByHospitalId = async (req, res) => {
  const { hospitalId } = req.params;
  try {
    const query = 'SELECT * FROM doctors WHERE hospital_id = $1 ORDER BY first_name';
    const { rows } = await pg.query(query, [hospitalId]);
    res.json(rows);
  } catch (err) {
    console.error('getDoctorsByHospitalId Error:', err);
    res.status(500).send('Server Error');
  }
};

// Get staff by hospital
exports.getStaffByHospitalId = async (req, res) => {
  const { hospitalId } = req.params;
  try {
    const query = 'SELECT * FROM staff WHERE hospital_id = $1 ORDER BY first_name';
    const { rows } = await pg.query(query, [hospitalId]);
    res.json(rows);
  } catch (err) {
    console.error('getStaffByHospitalId Error:', err);
    res.status(500).send('Server Error');
  }
};
