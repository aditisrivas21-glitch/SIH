const mongoose = require('mongoose');

const STATUS_VALUES = ['Booked', 'Checked-in', 'Procured', 'Payment Initiated', 'Paid', 'Cancelled'];

const bookingSchema = new mongoose.Schema(
  {
    farmerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Farmer', required: true },
    slotId: { type: mongoose.Schema.Types.ObjectId, ref: 'Slot', required: true },
    centerId: { type: mongoose.Schema.Types.ObjectId, ref: 'ProcurementCenter', required: true },
    tokenNumber: { type: Number, required: true },
    status: { type: String, enum: STATUS_VALUES, default: 'Booked' },
  },
  { timestamps: true }
);

bookingSchema.statics.STATUS_VALUES = STATUS_VALUES;

module.exports = mongoose.model('Booking', bookingSchema);
