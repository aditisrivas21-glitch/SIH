const mongoose = require('mongoose');

const slotSchema = new mongoose.Schema(
  {
    centerId: { type: mongoose.Schema.Types.ObjectId, ref: 'ProcurementCenter', required: true },
    date: { type: String, required: true }, // 'YYYY-MM-DD'
    capacity: { type: Number, required: true },
    bookedCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

// Prevent duplicate slots for the same center/date
slotSchema.index({ centerId: 1, date: 1 }, { unique: true });

module.exports = mongoose.model('Slot', slotSchema);
