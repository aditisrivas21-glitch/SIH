const express = require('express');
const router = express.Router();
const { getCenters, createCenter } = require('../controllers/centerController');

router.get('/', getCenters);
router.post('/', createCenter); // used to seed centers for the demo

module.exports = router;
