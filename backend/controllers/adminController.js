// controllers/userController.js
const pg = require('../db/pg'); // expects exported Pool or client with .query and optionally .connect()
const bcrypt = require('bcryptjs');

const ALLOWED_ROLES = ['admin', 'doctor', 'staff', 'patient'];

// --- Helpers ---
function badRequest(res, msg) {
  return res.status(400).json({ msg });
}

function isValidDateString(d) {
  if (!d) return false;
  const date = new Date(d);
  return !Number.isNaN(date.getTime());
}

// Very simple time validation "HH:MM" 24-hour
function isValidTimeString(t) {
  return typeof t === 'string' && /^\d{2}:\d{2}$/.test(t) &&
    (() => {
      const [hh, mm] = t.split(':').map(Number);
      return hh >= 0 && hh <= 23 && mm >= 0 && mm <= 59;
    })();
}

// Unified query runner with optional transaction support if pg.connect exists
async function runWithClient(execFn) {
  // if pg has connect (Pool), use a client so we can do transactions
  if (typeof pg.connect === 'function') {
    const client = await pg.connect();
    try {
      return await execFn(client);
    } finally {
      client.release();
    }
  } else {
    // fallback: use pg directly (no explicit client)
    return await execFn(pg);
  }
}

async function runQuery(clientLike, text, params) {
  // clientLike may be a client or the pool object depending on runWithClient
  return clientLike.query(text, params);
}

// --- Controllers ---

// User Management
exports.registerUser = async (req, res) => {
  const { username, password, role } = req.body || {};

  if (!username || !password || !role) return badRequest(res, 'username, password and role are required');
  if (!ALLOWED_ROLES.includes(role)) return badRequest(res, 'invalid role');

  try {
    await runWithClient(async (client) => {
      // duplicate username check
      const dup = await runQuery(client, 'SELECT id FROM users WHERE username = $1', [username]);
      if (dup.rows && dup.rows.length > 0) {
        return res.status(409).json({ msg: 'Username already exists' });
      }

      const salt = await bcrypt.genSalt(10);
      const passwordHash = await bcrypt.hash(password, salt);

      const insertQ = `
        INSERT INTO users (username, password_hash, role)
        VALUES ($1, $2, $3)
        RETURNING id, username, role;
      `;
      const result = await runQuery(client, insertQ, [username, passwordHash, role]);
      return res.status(201).json(result.rows[0]);
    });
  } catch (err) {
    console.error('registerUser error:', err);
    return res.status(500).send('Server Error');
  }
};

// Doctor Management
exports.addDoctor = async (req, res) => {
  const {
    userId, doctorId, firstName, lastName,
    specialization, contactNumber, email, departmentId
  } = req.body || {};

  if (!userId || !doctorId || !firstName || !lastName) {
    return badRequest(res, 'userId, doctorId, firstName and lastName are required');
  }

  try {
    await runWithClient(async (client) => {
      // check duplicate doctorId
      const dup = await runQuery(client, 'SELECT id FROM doctors WHERE doctor_id = $1', [doctorId]);
      if (dup.rows && dup.rows.length > 0) {
        return res.status(409).json({ msg: 'doctorId already exists' });
      }

      const insertQ = `
        INSERT INTO doctors (user_id, doctor_id, first_name, last_name, specialization, contact_number, email, department_id)
        VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
        RETURNING *;
      `;
      const vals = [userId, doctorId, firstName, lastName, specialization || null, contactNumber || null, email || null, departmentId || null];
      const result = await runQuery(client, insertQ, vals);
      return res.status(201).json(result.rows[0]);
    });
  } catch (err) {
    console.error('addDoctor error:', err);
    return res.status(500).send('Server Error');
  }
};

// Staff Management
exports.addStaff = async (req, res) => {
  const {
    userId, staffId, firstName, lastName,
    role, contactNumber, email, departmentId
  } = req.body || {};

  if (!userId || !staffId || !firstName || !lastName || !role) {
    return badRequest(res, 'userId, staffId, firstName, lastName and role are required');
  }

  if (!ALLOWED_ROLES.includes(role)) return badRequest(res, 'invalid role');

  try {
    await runWithClient(async (client) => {
      // duplicate staffId
      const dup = await runQuery(client, 'SELECT id FROM staff WHERE staff_id = $1', [staffId]);
      if (dup.rows && dup.rows.length > 0) {
        return res.status(409).json({ msg: 'staffId already exists' });
      }

      const insertQ = `
        INSERT INTO staff (user_id, staff_id, first_name, last_name, role, contact_number, email, department_id)
        VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
        RETURNING *;
      `;
      const vals = [userId, staffId, firstName, lastName, role, contactNumber || null, email || null, departmentId || null];
      const result = await runQuery(client, insertQ, vals);
      return res.status(201).json(result.rows[0]);
    });
  } catch (err) {
    console.error('addStaff error:', err);
    return res.status(500).send('Server Error');
  }
};

// Shift Management
exports.addShift = async (req, res) => {
  const { userId, shiftDate, startTime, endTime, hospitalId } = req.body || {};

  if (!userId || !shiftDate || !startTime || !endTime || !hospitalId) {
    return badRequest(res, 'userId, shiftDate, startTime, endTime and hospitalId are required');
  }
  if (!isValidDateString(shiftDate)) return badRequest(res, 'Invalid shiftDate');
  if (!isValidTimeString(startTime) || !isValidTimeString(endTime)) return badRequest(res, 'Invalid time format (HH:MM)');

  try {
    await runWithClient(async (client) => {
      const insertQ = `
        INSERT INTO shifts (user_id, shift_date, start_time, end_time, hospital_id)
        VALUES ($1,$2,$3,$4,$5)
        RETURNING *;
      `;
      const vals = [userId, shiftDate, startTime, endTime, hospitalId];
      const result = await runQuery(client, insertQ, vals);
      return res.status(201).json(result.rows[0]);
    });
  } catch (err) {
    console.error('addShift error:', err);
    return res.status(500).send('Server Error');
  }
};

// Attendance Management (Check-in)
exports.checkIn = async (req, res) => {
  const { userId, attendanceDate, checkInTime, hospitalId } = req.body || {};

  if (!userId || !attendanceDate || !checkInTime || !hospitalId) {
    return badRequest(res, 'userId, attendanceDate, checkInTime and hospitalId are required');
  }
  if (!isValidDateString(attendanceDate)) return badRequest(res, 'Invalid attendanceDate');
  if (!isValidTimeString(checkInTime)) return badRequest(res, 'Invalid checkInTime format (HH:MM)');

  try {
    await runWithClient(async (client) => {
      // Ensure no active open attendance for this user on the same date & hospital
      const existing = await runQuery(client, `
        SELECT id FROM attendance
        WHERE user_id = $1 AND attendance_date = $2 AND hospital_id = $3 AND check_out_time IS NULL
      `, [userId, attendanceDate, hospitalId]);

      if (existing.rows && existing.rows.length > 0) {
        return res.status(409).json({ msg: 'User already has an active check-in for this date' });
      }

      const insertQ = `
        INSERT INTO attendance (user_id, attendance_date, check_in_time, hospital_id)
        VALUES ($1,$2,$3,$4)
        RETURNING *;
      `;
      const result = await runQuery(client, insertQ, [userId, attendanceDate, checkInTime, hospitalId]);
      return res.status(201).json(result.rows[0]);
    });
  } catch (err) {
    console.error('checkIn error:', err);
    return res.status(500).send('Server Error');
  }
};

// Attendance Management (Check-out)
exports.checkOut = async (req, res) => {
  const { userId, attendanceDate, checkOutTime, hospitalId } = req.body || {};

  if (!userId || !attendanceDate || !checkOutTime || !hospitalId) {
    return badRequest(res, 'userId, attendanceDate, checkOutTime and hospitalId are required');
  }
  if (!isValidDateString(attendanceDate)) return badRequest(res, 'Invalid attendanceDate');
  if (!isValidTimeString(checkOutTime)) return badRequest(res, 'Invalid checkOutTime format (HH:MM)');

  try {
    await runWithClient(async (client) => {
      const updateQ = `
        UPDATE attendance
        SET check_out_time = $1
        WHERE user_id = $2 AND attendance_date = $3 AND hospital_id = $4 AND check_out_time IS NULL
        RETURNING *;
      `;
      const vals = [checkOutTime, userId, attendanceDate, hospitalId];
      const result = await runQuery(client, updateQ, vals);
      if (!result.rows || result.rows.length === 0) {
        return res.status(404).json({ msg: 'No active check-in found for this user today' });
      }
      return res.json(result.rows[0]);
    });
  } catch (err) {
    console.error('checkOut error:', err);
    return res.status(500).send('Server Error');
  }
};

// Billing Management - create bill
exports.createBill = async (req, res) => {
  const { patientId, admissionId, totalAmount, hospitalId } = req.body || {};

  if (!patientId || !admissionId || totalAmount == null || !hospitalId) {
    return badRequest(res, 'patientId, admissionId, totalAmount and hospitalId are required');
  }
  if (typeof totalAmount !== 'number' || totalAmount < 0) return badRequest(res, 'totalAmount must be a non-negative number');

  try {
    await runWithClient(async (client) => {
      const insertQ = `
        INSERT INTO billing (patient_id, admission_id, total_amount, hospital_id)
        VALUES ($1,$2,$3,$4)
        RETURNING *;
      `;
      const vals = [patientId, admissionId, totalAmount, hospitalId];
      const result = await runQuery(client, insertQ, vals);
      return res.status(201).json(result.rows[0]);
    });
  } catch (err) {
    console.error('createBill error:', err);
    return res.status(500).send('Server Error');
  }
};

// Update Bill Payment - increment paid_amount to avoid race condition overwrites
exports.updateBillPayment = async (req, res) => {
  const { billId, paidAmount, status } = req.body || {};

  if (!billId || paidAmount == null || !status) return badRequest(res, 'billId, paidAmount and status are required');
  if (typeof paidAmount !== 'number' || paidAmount < 0) return badRequest(res, 'paidAmount must be a non-negative number');

  try {
    await runWithClient(async (client) => {
      // Use update that increments paid_amount to avoid races overwriting previous payments.
      const updateQ = `
        UPDATE billing
        SET paid_amount = COALESCE(paid_amount, 0) + $1,
            status = $2
        WHERE id = $3
        RETURNING *;
      `;
      const vals = [paidAmount, status, billId];
      const result = await runQuery(client, updateQ, vals);
      if (!result.rows || result.rows.length === 0) {
        return res.status(404).json({ msg: 'Bill not found' });
      }
      return res.json(result.rows[0]);
    });
  } catch (err) {
    console.error('updateBillPayment error:', err);
    return res.status(500).send('Server Error');
  }
};

