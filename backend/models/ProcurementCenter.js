const mongoose = require('mongoose');

const procurementCenterSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    location: { type: String, required: true, trim: true },
    dailyCapacity: { type: Number, required: true, default: 100 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('ProcurementCenter', procurementCenterSchema);
