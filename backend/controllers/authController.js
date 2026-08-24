const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Farmer = require('../models/Farmer');

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '7d' });
};

// POST /api/register
const register = async (req, res) => {
  try {
    const { name, phone, password, aadhaarMock, village, cropType } = req.body;

    if (!name || !phone || !password) {
      return res.status(400).json({ message: 'name, phone, and password are required' });
    }

    const existing = await Farmer.findOne({ phone });
    if (existing) {
      return res.status(409).json({ message: 'Farmer with this phone already registered' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const farmer = await Farmer.create({
      name,
      phone,
      password: hashedPassword,
      aadhaarMock,
      village,
      cropType,
    });

    return res.status(201).json({
      _id: farmer._id,
      name: farmer.name,
      phone: farmer.phone,
      village: farmer.village,
      cropType: farmer.cropType,
      token: generateToken(farmer._id),
    });
  } catch (err) {
    return res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// POST /api/login
// Hackathon-simple: phone + password. Swap for OTP flow if time permits.
const login = async (req, res) => {
  try {
    const { phone, password } = req.body;

    if (!phone || !password) {
      return res.status(400).json({ message: 'phone and password are required' });
    }

    const farmer = await Farmer.findOne({ phone });
    if (!farmer) {
      return res.status(401).json({ message: 'Invalid phone or password' });
    }

    const isMatch = await bcrypt.compare(password, farmer.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid phone or password' });
    }

    return res.status(200).json({
      _id: farmer._id,
      name: farmer.name,
      phone: farmer.phone,
      token: generateToken(farmer._id),
    });
  } catch (err) {
    return res.status(500).json({ message: 'Server error', error: err.message });
  }
};

module.exports = { register, login };
