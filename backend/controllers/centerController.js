const ProcurementCenter = require('../models/ProcurementCenter');

// GET /api/centers
const getCenters = async (req, res) => {
  try {
    const centers = await ProcurementCenter.find();
    return res.status(200).json(centers);
  } catch (err) {
    return res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// POST /api/centers  (admin/setup use — seed centers for the demo)
const createCenter = async (req, res) => {
  try {
    const { name, location, dailyCapacity } = req.body;
    if (!name || !location) {
      return res.status(400).json({ message: 'name and location are required' });
    }
    const center = await ProcurementCenter.create({ name, location, dailyCapacity });
    return res.status(201).json(center);
  } catch (err) {
    return res.status(500).json({ message: 'Server error', error: err.message });
  }
};

module.exports = { getCenters, createCenter };
