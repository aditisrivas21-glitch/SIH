const Slot = require('../models/Slot');
const ProcurementCenter = require('../models/ProcurementCenter');

// GET /api/slots?centerId=&date=
const getSlots = async (req, res) => {
  try {
    const { centerId, date } = req.query;
    if (!centerId || !date) {
      return res.status(400).json({ message: 'centerId and date query params are required' });
    }

    let slot = await Slot.findOne({ centerId, date });

    // Auto-create the slot for that day using the center's default daily capacity
    // if it doesn't exist yet — keeps the demo flow smooth without manual seeding.
    if (!slot) {
      const center = await ProcurementCenter.findById(centerId);
      if (!center) {
        return res.status(404).json({ message: 'Center not found' });
      }
      slot = await Slot.create({ centerId, date, capacity: center.dailyCapacity });
    }

    return res.status(200).json({
      _id: slot._id,
      centerId: slot.centerId,
      date: slot.date,
      capacity: slot.capacity,
      bookedCount: slot.bookedCount,
      available: slot.capacity - slot.bookedCount,
    });
  } catch (err) {
    return res.status(500).json({ message: 'Server error', error: err.message });
  }
};

module.exports = { getSlots };
