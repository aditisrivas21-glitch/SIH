const Slot = require('../models/Slot');
const Booking = require('../models/Booking');
const StatusLog = require('../models/StatusLog');
const Farmer = require('../models/Farmer');
const { notifyFarmer } = require('../utils/notify');

// POST /api/bookings   (protected — farmerId comes from JWT)
// body: { slotId }
const createBooking = async (req, res) => {
  try {
    const { slotId } = req.body;
    const farmerId = req.farmerId;

    if (!slotId) {
      return res.status(400).json({ message: 'slotId is required' });
    }

    // Atomic increment: only succeeds if bookedCount < capacity.
    // This avoids race conditions when multiple farmers book the last slot at once.
    const slot = await Slot.findOneAndUpdate(
      { _id: slotId, $expr: { $lt: ['$bookedCount', '$capacity'] } },
      { $inc: { bookedCount: 1 } },
      { new: true }
    );

    if (!slot) {
      return res.status(409).json({ message: 'Slot is full or does not exist' });
    }

    const tokenNumber = slot.bookedCount; // simple sequential token per slot

    const booking = await Booking.create({
      farmerId,
      slotId: slot._id,
      centerId: slot.centerId,
      tokenNumber,
      status: 'Booked',
    });

    await StatusLog.create({ bookingId: booking._id, status: 'Booked' });

    const farmer = await Farmer.findById(farmerId);
    if (farmer) {
      await notifyFarmer(
        farmer.phone,
        `Booking confirmed. Your token number is ${tokenNumber}.`
      );
    }

    return res.status(201).json(booking);
  } catch (err) {
    return res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// GET /api/bookings/:id
const getBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('farmerId', 'name phone village')
      .populate('centerId', 'name location');
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }
    return res.status(200).json(booking);
  } catch (err) {
    return res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// PATCH /api/bookings/:id/status   body: { status }
const STATUS_MESSAGES = {
  'Checked-in': 'You have been checked in at the center.',
  Procured: 'Your produce has been procured.',
  'Payment Initiated': 'Your payment has been initiated.',
  Paid: 'Payment complete. Thank you!',
  Cancelled: 'Your booking has been cancelled.',
};

const updateBookingStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const validStatuses = Booking.STATUS_VALUES;

    if (!status || !validStatuses.includes(status)) {
      return res.status(400).json({ message: `status must be one of: ${validStatuses.join(', ')}` });
    }

    const booking = await Booking.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    await StatusLog.create({ bookingId: booking._id, status });

    const farmer = await Farmer.findById(booking.farmerId);
    if (farmer && STATUS_MESSAGES[status]) {
      await notifyFarmer(farmer.phone, STATUS_MESSAGES[status]);
    }

    return res.status(200).json(booking);
  } catch (err) {
    return res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// GET /api/queue/:centerId/current
// "Current" = oldest booking still in "Checked-in" state (being served now).
const getCurrentQueue = async (req, res) => {
  try {
    const { centerId } = req.params;
    const current = await Booking.findOne({ centerId, status: 'Checked-in' })
      .sort({ updatedAt: 1 })
      .populate('farmerId', 'name phone');

    return res.status(200).json({ current: current || null });
  } catch (err) {
    return res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// POST /api/queue/:centerId/next
// Advances the queue: marks the current "Checked-in" booking as "Procured",
// then returns the next "Booked" token so admin can check them in.
const advanceQueue = async (req, res) => {
  try {
    const { centerId } = req.params;

    const current = await Booking.findOne({ centerId, status: 'Checked-in' }).sort({ updatedAt: 1 });
    if (current) {
      current.status = 'Procured';
      await current.save();
      await StatusLog.create({ bookingId: current._id, status: 'Procured' });
      const farmer = await Farmer.findById(current.farmerId);
      if (farmer) await notifyFarmer(farmer.phone, STATUS_MESSAGES.Procured);
    }

    const next = await Booking.findOne({ centerId, status: 'Booked' })
      .sort({ tokenNumber: 1 })
      .populate('farmerId', 'name phone');

    return res.status(200).json({ justProcured: current || null, next: next || null });
  } catch (err) {
    return res.status(500).json({ message: 'Server error', error: err.message });
  }
};

module.exports = {
  createBooking,
  getBooking,
  updateBookingStatus,
  getCurrentQueue,
  advanceQueue,
};
