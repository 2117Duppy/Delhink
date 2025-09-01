const Bed = require('../models/bed');
const pg = require('../db/pg');

// Get live bed availability
exports.getBedAvailability = async (req, res) => {
  const { hospitalId, bedType } = req.query;
  try {
    const query = {};
    if (hospitalId) query.hospitalId = hospitalId;
    if (bedType) query.bedType = bedType;

    const beds = await Bed.find(query).lean(); // lean() = faster, plain objects
    res.json(beds);
  } catch (err) {
    console.error('Bed Availability Error:', err);
    res.status(500).send('Server Error');
  }
};

// Admit a patient (assign bed and create admission record)
exports.admitPatient = async (req, res) => {
  const { hospitalId, bedNumber, patientId, patientName, admissionDate, bedType } = req.body;

  if (!hospitalId || !bedNumber || !patientId || !patientName || !admissionDate || !bedType) {
    return res.status(400).json({ msg: 'Missing required fields' });
  }

  try {
    // 1. Update bed status in MongoDB
    let bed = await Bed.findOne({ hospitalId, bedNumber });
    if (!bed) {
      bed = new Bed({ hospitalId, bedNumber, bedType, isOccupied: true, patientId, lastUpdated: new Date() });
    } else if (bed.isOccupied) {
      return res.status(400).json({ msg: 'Bed is already occupied' });
    }

    bed.isOccupied = true;
    bed.patientId = patientId;
    bed.lastUpdated = new Date();
    await bed.save();

    // 2. Create admission record in PostgreSQL
    const admissionQuery = `
      INSERT INTO admissions (patient_id, patient_name, hospital_id, bed_number, bed_type, admission_date, status)
      VALUES ($1, $2, $3, $4, $5, $6, 'admitted')
      RETURNING *;
    `;
    const admissionValues = [patientId, patientName, hospitalId, bedNumber, bedType, admissionDate];
    const { rows } = await pg.query(admissionQuery, admissionValues);

    res.status(201).json({ bed, admission: rows[0] });
  } catch (err) {
    console.error('Admit Patient Error:', err);
    res.status(500).send('Server Error');
  }
};

// Discharge a patient (free up bed and update admission record)
exports.dischargePatient = async (req, res) => {
  const { hospitalId, bedNumber, patientId, dischargeDate } = req.body;

  if (!hospitalId || !bedNumber || !patientId || !dischargeDate) {
    return res.status(400).json({ msg: 'Missing required fields' });
  }

  try {
    // 1. Update bed status in MongoDB
    const bed = await Bed.findOne({ hospitalId, bedNumber });
    if (!bed) {
      return res.status(404).json({ msg: 'Bed not found' });
    }
    if (!bed.isOccupied || bed.patientId !== patientId) {
      return res.status(400).json({ msg: 'Bed not occupied by this patient' });
    }

    bed.isOccupied = false;
    bed.patientId = null;
    bed.lastUpdated = new Date();
    await bed.save();

    // 2. Update admission record in PostgreSQL
    const dischargeQuery = `
      UPDATE admissions
      SET discharge_date = $1, status = 'discharged'
      WHERE patient_id = $2 AND hospital_id = $3 AND bed_number = $4 AND status = 'admitted'
      RETURNING *;
    `;
    const dischargeValues = [dischargeDate, patientId, hospitalId, bedNumber];
    const { rows } = await pg.query(dischargeQuery, dischargeValues);

    if (rows.length === 0) {
      return res.status(400).json({ msg: 'No active admission found for this patient/bed' });
    }

    res.json({ bed, admission: rows[0] });
  } catch (err) {
    console.error('Discharge Patient Error:', err);
    res.status(500).send('Server Error');
  }
};
