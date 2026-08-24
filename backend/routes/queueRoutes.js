const express = require('express');
const router = express.Router();
const { getCurrentQueue, advanceQueue } = require('../controllers/bookingController');

router.get('/:centerId/current', getCurrentQueue);
router.post('/:centerId/next', advanceQueue);

module.exports = router;
