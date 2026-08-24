const mongoose = require('mongoose');

const farmerSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    phone: { type: String, required: true, unique: true, trim: true },
    password: { type: String, required: true }, // hashed
    aadhaarMock: { type: String, trim: true },
    village: { type: String, trim: true },
    cropType: { type: String, trim: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Farmer', farmerSchema);
