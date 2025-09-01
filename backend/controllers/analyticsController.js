const OPDQueue = require('../models/opdQueue');
const Bed = require('../models/bed');
const InventoryItem = require('../models/inventoryItem');
const pg = require('../db/pg');

// --- Helpers ---
function badRequest(res, msg) {
  return res.status(400).json({ msg });
}

// Get current OPD loads across hospitals
exports.getOPDLoad = async (req, res) => {
  const { hospitalId, department } = req.query;
  try {
    const query = { status: { $in: ['waiting', 'in-progress'] } };
    if (hospitalId) query.hospitalId = hospitalId;
    if (department) query.department = department;

    const opdLoad = await OPDQueue.countDocuments(query);
    return res.json({ opdLoad });
  } catch (err) {
    console.error('getOPDLoad error:', err);
    return res.status(500).send('Server Error');
  }
};

// Get bed occupancy rates
exports.getBedOccupancy = async (req, res) => {
  const { hospitalId, bedType } = req.query;
  try {
    const match = {};
    if (hospitalId) match.hospitalId = hospitalId;
    if (bedType) match.bedType = bedType;

    const result = await Bed.aggregate([
      { $match: match },
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          occupied: { $sum: { $cond: ['$isOccupied', 1, 0] } }
        }
      }
    ]);

    const { total = 0, occupied = 0 } = result[0] || {};
    const occupancyRate = total > 0 ? (occupied / total) * 100 : 0;

    return res.json({
      totalBeds: total,
      occupiedBeds: occupied,
      occupancyRate: occupancyRate.toFixed(2)
    });
  } catch (err) {
    console.error('getBedOccupancy error:', err);
    return res.status(500).send('Server Error');
  }
};

// Get inventory usage trends (simplified)
exports.getInventoryUsageTrends = async (req, res) => {
  const { hospitalId, itemType } = req.query;
  try {
    const query = {};
    if (hospitalId) query.hospitalId = hospitalId;
    if (itemType) query.itemType = itemType;

    const inventory = await InventoryItem.find(query).select('itemName itemType quantity lastUpdatedAt');
    return res.json(inventory);
  } catch (err) {
    console.error('getInventoryUsageTrends error:', err);
    return res.status(500).send('Server Error');
  }
};

// Get patient admission trends
exports.getAdmissionTrends = async (req, res) => {
  const { hospitalId, startDate, endDate, granularity } = req.query;

  if (startDate && isNaN(Date.parse(startDate))) return badRequest(res, 'Invalid startDate');
  if (endDate && isNaN(Date.parse(endDate))) return badRequest(res, 'Invalid endDate');

  // whitelist granularity
  const allowedGrains = ['day', 'month'];
  const grain = allowedGrains.includes(granularity) ? granularity : 'day';

  try {
    let query = `
      SELECT DATE_TRUNC($1, admission_date) AS admission_period,
             COUNT(*) AS admissions
      FROM admissions
    `;
    const params = [grain];
    const whereClauses = [];

    if (hospitalId) {
      whereClauses.push(`hospital_id = $${params.length + 1}`);
      params.push(hospitalId);
    }
    if (startDate) {
      whereClauses.push(`admission_date >= $${params.length + 1}`);
      params.push(startDate);
    }
    if (endDate) {
      whereClauses.push(`admission_date <= $${params.length + 1}`);
      params.push(endDate);
    }

    if (whereClauses.length > 0) {
      query += ' WHERE ' + whereClauses.join(' AND ');
    }

    query += ' GROUP BY admission_period ORDER BY admission_period;';

    const result = await pg.query(query, params);
    return res.json(result.rows);
  } catch (err) {
    console.error('getAdmissionTrends error:', err);
    return res.status(500).send('Server Error');
  }
};
