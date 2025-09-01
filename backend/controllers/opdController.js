const OPDQueue = require('../models/opdQueue');

// Helper for 400 Bad Request
const badRequest = (res, msg) => res.status(400).json({ msg });

// Generate a new OPD token
exports.generateToken = async (req, res) => {
  const { patientName, department, priority, hospitalId } = req.body;
  if (!patientName || !department || !hospitalId) return badRequest(res, 'Missing required fields');

  try {
    const token = `OPD-${Date.now()}`; // Simple token; can be replaced with sequence per hospital/department
    const newEntry = new OPDQueue({ token, patientName, department, priority, hospitalId });
    await newEntry.save();
    res.status(201).json(newEntry);
  } catch (err) {
    console.error('generateToken Error:', err);
    res.status(500).send('Server Error');
  }
};

// Get current OPD queue status
exports.getQueueStatus = async (req, res) => {
  const { hospitalId, department } = req.query;
  try {
    const query = { status: { $in: ['waiting', 'in-progress'] } };
    if (hospitalId) query.hospitalId = hospitalId;
    if (department) query.department = department;

    const queue = await OPDQueue.find(query).sort({ createdAt: 1 }).lean();
    res.json(queue);
  } catch (err) {
    console.error('getQueueStatus Error:', err);
    res.status(500).send('Server Error');
  }
};

// Update OPD token status
exports.updateTokenStatus = async (req, res) => {
  const { token, status } = req.body;
  if (!token || !status) return badRequest(res, 'Missing token or status');

  try {
    const opdEntry = await OPDQueue.findOne({ token });
    if (!opdEntry) return res.status(404).json({ msg: 'Token not found' });

    opdEntry.status = status;
    opdEntry.lastUpdated = new Date();
    await opdEntry.save();
    res.json(opdEntry);
  } catch (err) {
    console.error('updateTokenStatus Error:', err);
    res.status(500).send('Server Error');
  }
};
